// src/utils/syncEngine.ts
import { GameState, Contestant, Question, FFFQuestion, FFFSubmission, OptionKey } from '@/types/game';
import questionsData from '@/data/questions.json';
import fffQuestionsData from '@/data/fffQuestions.json';
import { INITIAL_CONTESTANTS } from '@/data/initialContestants';
import { audioManager } from './audioManager';
import { RealtimeManager } from '@/lib/supabase/realtime';
import type { RealtimeConnectionStatus } from '@/lib/supabase/realtime';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export interface GameEventPayload {
  type: string;
  room_pin: string;
  sender_role: 'HOST' | 'GUEST';
  sender_id?: string;
  timestamp: number;
  data: Record<string, unknown>;
}

const STORAGE_KEY_STATE = 'kbc_game_state';
const STORAGE_KEY_CONTESTANTS = 'kbc_contestants_state';
const CHANNEL_NAME = 'kbc_broadcast_network';

function nextQuestionCycleSeed(currentSeed: number) {
  // A step coprime to 2, 3, 5 and 7 changes every rotating variant pool
  // (the bank uses two to seven choices per level) on each new game.
  const steps = Array.from({ length: 210 }, (_, index) => index + 1)
    .filter((step) => [2, 3, 5, 7].every((factor) => step % factor !== 0));
  return currentSeed + steps[Math.floor(Math.random() * steps.length)];
}

export function isProductionBackendMissing(): boolean {
  return process.env.NODE_ENV === 'production' && !isSupabaseConfigured();
}

export class SyncEngine {
  private localChannel: BroadcastChannel | null = null;
  private realtimeManager: RealtimeManager | null = null;
  private listeners: Set<(state: GameState, contestants: Contestant[]) => void> = new Set();
  private realtimeStatusListeners: Set<(status: RealtimeConnectionStatus) => void> = new Set();
  private realtimeStatus: RealtimeConnectionStatus = 'CONNECTING';
  private state: GameState;
  private contestants: Contestant[];
  private serverQuestion: Question | null = null;
  private roomPin: string = '7860';
  private fffStartTime: number = 0;
  private serverClockOffsetMs = 0;
  private fffStartPending = false;
  private fffAnnouncementWrite: Promise<void> = Promise.resolve();
  private fffLockWrite: Promise<void> = Promise.resolve();
  private timerInterval: NodeJS.Timeout | null = null;
  private roomSyncInterval: NodeJS.Timeout | null = null;
  private roomSyncInFlight = false;
  private hostActionPending = 0;
  private serverStateWritePending = 0;
  private authenticatedRole: 'HOST' | 'GUEST' | null = null;
  private serverStateWrite: Promise<void> = Promise.resolve();
  private hostSelectionWrite: Promise<void> = Promise.resolve();
  private hostAnswerWrite: Promise<void> = Promise.resolve();
  // Prevent an older in-flight server read from undoing a host action such as reset.
  private localStateRevision = 0;
  private lastRealtimeStateAt = 0;

  public connectAuthenticatedRoom(roomPin: string, role: 'HOST' | 'GUEST') {
    this.roomPin = roomPin;
    this.state.room_pin = roomPin;
    this.authenticatedRole = role;
    this.realtimeManager?.leave();
    this.realtimeManager = new RealtimeManager(roomPin);
    this.setRealtimeStatus('CONNECTING');
    this.realtimeManager.init(
      (event) => this.handleIncomingEvent(event),
      (status) => this.setRealtimeStatus(status),
    );

    void this.syncRoomFromServer();
    this.updateRoomSyncInterval();
  }

  public disconnectAuthenticatedRoom() {
    if (this.roomSyncInterval) clearInterval(this.roomSyncInterval);
    this.roomSyncInterval = null;
    this.authenticatedRole = null;
    this.realtimeManager?.leave();
    this.realtimeManager = null;
    this.setRealtimeStatus('OFFLINE');
  }

  public getRealtimeStatus(): RealtimeConnectionStatus {
    return this.realtimeStatus;
  }

  public subscribeRealtimeStatus(cb: (status: RealtimeConnectionStatus) => void): () => void {
    this.realtimeStatusListeners.add(cb);
    cb(this.realtimeStatus);
    return () => this.realtimeStatusListeners.delete(cb);
  }

  private setRealtimeStatus(status: RealtimeConnectionStatus) {
    this.realtimeStatus = status;
    this.updateRoomSyncInterval();
    this.realtimeStatusListeners.forEach((listener) => listener(status));
  }

  private updateRoomSyncInterval() {
    if (!this.authenticatedRole) return;
    if (this.roomSyncInterval) clearInterval(this.roomSyncInterval);
    // Realtime is the fast path; poll quickly while it is connecting/unhealthy
    // and keep a lighter health check once cross-device events are flowing.
    const intervalMs = this.realtimeStatus === 'CONNECTED' ? 1000 : 500;
    this.roomSyncInterval = setInterval(() => void this.syncRoomFromServer(), intervalMs);
  }

  private async syncRoomFromServer() {
    if (this.roomSyncInFlight || !this.authenticatedRole) return;
    const revisionAtRequest = this.localStateRevision;
    this.roomSyncInFlight = true;
    try {
      const requestStartedAt = Date.now();
      const response = await fetch('/api/room/state', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) return;
      const result = await response.json();
      const responseReceivedAt = Date.now();
      if (Number.isFinite(result.server_now)) {
        this.serverClockOffsetMs = result.server_now - (requestStartedAt + responseReceivedAt) / 2;
      }
      const incomingState = result?.state as GameState | undefined;
      if (!result?.success || !incomingState || incomingState.room_pin !== this.roomPin) return;
      const receivedQuestion = result.question && typeof result.question.id === 'string'
        ? result.question as Question
        : null;
      if (receivedQuestion) this.serverQuestion = receivedQuestion;
      else if (!incomingState.active_contestant_id) this.serverQuestion = null;
      else if (this.serverQuestion && this.serverQuestion.question_number !== incomingState.current_question_index + 1) this.serverQuestion = null;
      const incomingContestants = Array.isArray(result.contestants)
        ? result.contestants as Contestant[]
        : null;
      const fffPhases: GameState['phase'][] = ['FFF_ANNOUNCEMENT', 'FFF_ACTIVE', 'FFF_LOCKED', 'FFF_LEADERBOARD'];
      const sameFFFround = this.authenticatedRole === 'HOST' &&
        fffPhases.includes(this.state.phase) && fffPhases.includes(incomingState.phase) &&
        incomingState.current_group === this.state.current_group &&
        incomingState.current_fff_index === this.state.current_fff_index;
      let mergedFFFResults = false;

      // Room-state reads can be stale while a newer host event or write is in
      // flight. Keep the stale screen guard for game state, but still merge
      // server-recorded submissions for the same FFF round so a recent answer
      // is not discarded with that stale snapshot.
      if (sameFFFround && incomingContestants) {
        const serverResults = new Map(
          incomingContestants
            .filter((contestant) => contestant.group === this.state.current_group && contestant.last_fff_result)
            .map((contestant) => [contestant.id, contestant.last_fff_result!]),
        );
        if (serverResults.size > 0) {
          this.contestants = this.contestants.map((contestant) => {
            const serverResult = serverResults.get(contestant.id);
            if (!serverResult || JSON.stringify(contestant.last_fff_result) === JSON.stringify(serverResult)) {
              return contestant;
            }
            mergedFFFResults = true;
            return { ...contestant, last_fff_result: serverResult };
          });
        }
      }

      if (revisionAtRequest !== this.localStateRevision) {
        // A guest can receive the revealed result over Broadcast before the
        // authorized server read finishes. Keep that newer room state, but
        // still notify once the server supplies the answer key for the result.
        if (this.authenticatedRole === 'GUEST' && receivedQuestion?.correct_option &&
            incomingState.is_revealed && incomingState.host_revealed_result &&
            this.state.is_revealed && this.state.host_revealed_result) this.notify();
        if (mergedFFFResults) {
          this.saveToStorage();
          this.notify();
        }
        return;
      }
      if (this.authenticatedRole === 'HOST' && (this.hostActionPending > 0 || this.serverStateWritePending > 0)) {
        if (mergedFFFResults) {
          this.saveToStorage();
          this.notify();
        }
        return;
      }
      // A read may have started before a newer event, or may beat the paired
      // database write. Never let that stale response roll a screen backward.
      if (this.lastRealtimeStateAt > requestStartedAt || responseReceivedAt - this.lastRealtimeStateAt < 1200) {
        if (this.authenticatedRole === 'GUEST' && receivedQuestion?.correct_option &&
            incomingState.is_revealed && incomingState.host_revealed_result &&
            this.state.is_revealed && this.state.host_revealed_result) this.notify();
        if (mergedFFFResults) {
          this.saveToStorage();
          this.notify();
        }
        return;
      }

      const timerChanged = this.state.timer_active !== incomingState.timer_active ||
        this.state.timer_end_timestamp !== incomingState.timer_end_timestamp;
      this.state = { ...incomingState, last_updated_at: Date.now() };
      if (incomingContestants) this.contestants = incomingContestants;

      // The database stores the start/deadline, while this browser owns the
      // one-second display tick. Always derive the visible value from the
      // shared deadline so polling cannot reset it to the stale stored value.
      if (this.state.timer_active && this.state.timer_end_timestamp) {
        const remaining = this.getRemainingSeconds(this.state.timer_end_timestamp);
        this.state.timer_seconds = remaining;
        if (remaining > 0) {
          if (timerChanged || !this.timerInterval) this.startTimer(remaining);
        } else {
          this.stopTimer();
          this.state.timer_seconds = 0;
          this.state.timer_active = false;
        }
      } else if (timerChanged) {
        this.stopTimer();
      }

      this.saveToStorage();
      this.notify();
    } catch {
      // Realtime remains the fast path; the next poll retries server hydration.
    } finally {
      this.roomSyncInFlight = false;
    }
  }

  private persistRoomToServer() {
    const snapshot = { ...this.state, room_pin: this.roomPin };
    const snapshotRevision = this.localStateRevision;
    this.serverStateWritePending += 1;
    this.serverStateWrite = this.serverStateWrite
      .then(async () => {
        // A queued snapshot can become obsolete while an earlier write drains.
        // Never let it overwrite state from a newer host action.
        if (snapshotRevision !== this.localStateRevision) return;
        const response = await fetch('/api/room/state', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({ state: snapshot }),
        });
        if (!response.ok) console.warn('[SyncEngine] Room state persistence failed.');
      })
      .catch(() => console.warn('[SyncEngine] Room state persistence failed.'))
      .finally(() => { this.serverStateWritePending = Math.max(0, this.serverStateWritePending - 1); });
  }

  constructor() {
    this.state = this.getInitialState();
    this.contestants = [...INITIAL_CONTESTANTS];

    if (typeof window !== 'undefined') {
      // 1. Initialize Browser Local Channel (Fallback & Intra-browser speed)
      try {
        this.localChannel = new BroadcastChannel(CHANNEL_NAME);
        this.localChannel.onmessage = (event: MessageEvent<GameEventPayload>) => {
          this.handleIncomingEvent(event.data);
        };
      } catch (e) {
        console.warn('BroadcastChannel not supported in this environment', e);
      }

      // Supabase Realtime is connected only after the host or guest session is
      // authenticated. An anonymous startup channel can cache the public API
      // key as its Realtime auth and race with the later room session.
      if (!isSupabaseConfigured()) {
        console.log('[SyncEngine] Running in Local Fallback mode (Supabase not configured)');
      }

      // Check localStorage for saved session
      this.loadFromStorage();
      (window as any).syncEngine = this;

      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY_STATE || e.key === STORAGE_KEY_CONTESTANTS) {
          this.loadFromStorage();
          this.notify();
        }
      });
    }
  }

  private getInitialState(): GameState {
    return {
      room_id: 'ROOM-ALPHA',
      room_pin: '7860',
      phase: 'LOBBY',
      current_group: 1,
      active_contestant_id: null,
      current_question_index: 0,
      current_fff_index: 0,
      selected_option: null,
      is_locked: false,
      is_revealed: false,
      eliminated_options: [],
      call_friend: {
        active: false,
        phase: 'DIALING',
        friend_name: 'Dr. Ramesh Sundaram',
        friend_avatar: '👨‍🏫',
        friend_occupation: 'History & Civics Professor',
        suggested_option: 'B',
        confidence_percent: 85,
        advice_text: 'Based on the facts, I am quite certain the answer is option B.',
        timer_seconds: 30,
      },
      timer_seconds: 45,
      timer_active: false,
      timer_end_timestamp: null,
      host_revealed_result: false,
      last_updated_at: Date.now(),
    };
  }

  private loadFromStorage() {
    if (typeof window === 'undefined') return;
    try {
      const storedState = localStorage.getItem(STORAGE_KEY_STATE);
      if (storedState) {
        this.state = JSON.parse(storedState);
      }
      const storedContestants = localStorage.getItem(STORAGE_KEY_CONTESTANTS);
      if (storedContestants) {
        this.contestants = JSON.parse(storedContestants);
      }

      if (this.state.timer_active && this.state.timer_end_timestamp) {
        const remaining = this.getRemainingSeconds(this.state.timer_end_timestamp);
        if (remaining > 0) {
          this.startTimer(remaining);
        } else {
          this.state.timer_seconds = 0;
          this.state.timer_active = false;
        }
      }
    } catch {}
  }

  private saveToStorage() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(this.state));
      localStorage.setItem(STORAGE_KEY_CONTESTANTS, JSON.stringify(this.contestants));
    } catch {}
  }

  public subscribe(cb: (state: GameState, contestants: Contestant[]) => void): () => void {
    this.listeners.add(cb);
    cb(this.state, this.contestants);
    return () => this.listeners.delete(cb);
  }

  private notify() {
    this.listeners.forEach((cb) => cb(this.state, this.contestants));
  }

  public applyServerRoomSnapshot(state: GameState, contestants: Contestant[]) {
    if (!state || state.room_pin !== this.roomPin || !Array.isArray(contestants)) return;
    // Invalidate any GET /api/room/state started before this explicit accept
    // response; otherwise an older QUESTION_ACTIVE snapshot can beat the
    // authoritative CONTESTANT_INTRO state and reveal the next screen early.
    this.localStateRevision += 1;
    this.lastRealtimeStateAt = Date.now();
    this.state = { ...state, last_updated_at: Date.now() };
    this.contestants = contestants;
    this.serverQuestion = null;
    if (this.state.timer_active && this.state.timer_end_timestamp) {
      const remaining = this.getRemainingSeconds(this.state.timer_end_timestamp);
      this.state.timer_seconds = remaining;
      if (remaining > 0) this.startTimer(remaining);
      else {
        this.state.timer_active = false;
        this.state.timer_seconds = 0;
        this.stopTimer();
      }
    } else {
      this.stopTimer();
    }
    this.saveToStorage();
    this.notify();
    if (this.authenticatedRole) void this.syncRoomFromServer();
  }

  private getServerNow() {
    return Date.now() + this.serverClockOffsetMs;
  }

  private getRemainingSeconds(deadline: number) {
    return Math.max(0, Math.ceil((deadline - this.getServerNow()) / 1000));
  }

  private broadcast(type: string, data: Record<string, unknown>, sender_role: 'HOST' | 'GUEST' = 'HOST', sender_id?: string, persist = true) {
    if (sender_role === 'HOST') this.localStateRevision += 1;
    const payload: GameEventPayload = {
      type,
      room_pin: this.roomPin,
      sender_role,
      sender_id,
      timestamp: Date.now(),
      data: sender_role === 'HOST' ? { ...data, version: this.localStateRevision } : data,
    };

    const guestSafePayload = this.sanitizeHostPayload(payload);

    // 1. Post to local BroadcastChannel (intra-browser instant)
    if (this.localChannel) {
      this.localChannel.postMessage(guestSafePayload);
    }

    // 2. Post to Supabase Realtime (cross-device multiplayer)
    if (this.realtimeManager) {
      this.realtimeManager.broadcast(guestSafePayload);
    }

    if (persist && this.authenticatedRole === 'HOST' && sender_role === 'HOST') {
      this.persistRoomToServer();
    }

    this.saveToStorage();
    this.notify();
    // The host's Broadcast payload intentionally strips answer keys. After a
    // reveal, fetch the server-authorized result so guests can render the same
    // correct/incorrect feedback without broadcasting private answer data.
    if (payload.type === 'STATE_SYNC' && payload.sender_role === 'HOST' &&
        this.authenticatedRole === 'GUEST' && this.state.is_revealed && this.state.host_revealed_result) {
      void this.syncRoomFromServer();
    }
  }

  private sanitizeHostPayload(payload: GameEventPayload): GameEventPayload {
    if (payload.sender_role !== 'HOST' || payload.type !== 'STATE_SYNC') return payload;

    const state = payload.data.state as GameState | undefined;
    const contestants = payload.data.contestants as Contestant[] | undefined;
    const safeState = state
      ? {
          ...state,
          call_friend: {
            ...state.call_friend,
            suggested_option: null as unknown as OptionKey,
            advice_text: state.call_friend.active ? 'Your friend is still thinking.' : '',
          },
        }
      : state;
    const revealFFFResults = state?.phase === 'FFF_LEADERBOARD';
    const safeContestants = Array.isArray(contestants)
      ? contestants.map(({ access_code: _accessCode, last_fff_result, ...contestant }) => ({
          ...contestant,
          access_code: 'PROTECTED',
          ...(revealFFFResults && contestant.group === state?.current_group && last_fff_result
            ? { last_fff_result }
            : {}),
        }))
      : contestants;

    return {
      ...payload,
      data: {
        ...payload.data,
        ...(safeState ? { state: safeState } : {}),
        ...(safeContestants ? { contestants: safeContestants } : {}),
      },
    };
  }

  private handleIncomingEvent(payload: GameEventPayload) {
    if (payload.room_pin !== this.roomPin) return;
    const eventVersion = Number(payload.data?.version);
    if (payload.sender_role === 'HOST' && Number.isFinite(eventVersion)) {
      // Realtime and BroadcastChannel can deliver an older host snapshot after
      // a newer action has already rendered (for example FFF question N+1,
      // followed by a delayed announcement snapshot for question N). Applying
      // it causes the screen to flash the new question and then revert.
      if (eventVersion < this.localStateRevision) return;
      this.localStateRevision = Math.max(this.localStateRevision, eventVersion);
    }

    switch (payload.type) {
      case 'STATE_SYNC': {
        const incomingState = payload.data.state as GameState;
        this.lastRealtimeStateAt = Date.now();
        if (Number.isFinite(payload.data.server_now)) {
          this.serverClockOffsetMs = Number(payload.data.server_now) - Date.now();
        }
        if (Number.isFinite(payload.data.server_start_time)) {
          this.fffStartTime = Number(payload.data.server_start_time);
        }
        const timerChanged = this.state.timer_active !== incomingState.timer_active ||
          this.state.timer_end_timestamp !== incomingState.timer_end_timestamp;
        this.state = { ...incomingState, last_updated_at: payload.timestamp };
        if (payload.data.contestants) {
          const incomingContestants = payload.data.contestants as Contestant[];
          const clearPreviousFFFResults = incomingState.phase === 'FFF_ACTIVE';
          this.contestants = incomingContestants.map((incoming) => {
            const current = this.contestants.find((contestant) => contestant.id === incoming.id);
            return {
              ...incoming,
              access_code: incoming.access_code === 'PROTECTED' && current?.access_code
                ? current.access_code
                : incoming.access_code,
              last_fff_result: clearPreviousFFFResults
                ? incoming.last_fff_result
                : incoming.last_fff_result || current?.last_fff_result,
            };
          });
        }

        // Synchronize deadline and run local timer without spamming ticks
        if (this.state.timer_active && this.state.timer_end_timestamp) {
          const remaining = this.getRemainingSeconds(this.state.timer_end_timestamp);
          this.state.timer_seconds = remaining;
          if (remaining > 0) {
            if (timerChanged || !this.timerInterval) this.startTimer(remaining);
          } else {
            this.stopTimer();
            this.state.timer_seconds = 0;
            this.state.timer_active = false;
          }
        } else if (!this.state.timer_active) {
          this.stopTimer();
        }
        break;
      }

      case 'FFF_SUBMIT': {
        const submission = payload.data as unknown as FFFSubmission;
        if (this.state.phase !== 'FFF_ACTIVE' && this.state.phase !== 'FFF_LOCKED') {
          return;
        }

        const idx = this.contestants.findIndex((c) => c.id === submission.player_id);
        if (idx !== -1) {
          this.contestants[idx] = {
            ...this.contestants[idx],
            last_fff_result: submission,
          };
          this.saveToStorage();
          this.notify();
        }
        break;
      }

      case 'ANSWER_SELECT': {
        // Enforce strict host-only permission: guests cannot select answers in Hot Seat
        if (payload.sender_role === 'HOST') {
          this.state.selected_option = payload.data.option as OptionKey;
          this.state.phase = 'ANSWER_SELECTED';
          audioManager.play('answer_select');
        }
        break;
      }

      case 'ANSWER_LOCK': {
        // Enforce strict host-only permission: guests cannot lock answers in Hot Seat
        if (payload.sender_role === 'HOST') {
          this.state.is_locked = true;
          this.state.phase = 'ANSWER_LOCKED';
          this.state.timer_active = false;
          audioManager.stop('suspense_loop');
          audioManager.stop('clock_tick');
          audioManager.play('answer_lock');
        }
        break;
      }
    }

    this.saveToStorage();
    this.notify();
  }

  // --- Host Actions ---

  public hostSetRoomPin(pin: string) {
    this.roomPin = pin;
    this.state.room_pin = pin;
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public async hostStartGame(contestantId?: string) {
    if (contestantId && this.authenticatedRole === 'HOST') {
      try {
        await this.runHostRoomAction('START_GAME', { contestant_id: contestantId });
        audioManager.play('intro');
      } catch (error) {
        console.error('[Hot Seat] Could not start selected contestant.', error);
      }
      return;
    }
    this.state.phase = 'SELECTING_CONTESTANT';
    audioManager.play('intro');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostTriggerFFFAnnouncement() {
    const canStart = ['LOBBY', 'SELECTING_CONTESTANT', 'ROUND_COMPLETE'].includes(this.state.phase) ||
      (this.state.phase === 'FFF_LEADERBOARD' && !this.state.active_contestant_id);
    if (!canStart) return;
    // Keep the current question visible until the server confirms the next
    // persisted index. Optimistically incrementing here made the next question
    // flash briefly, then revert when the authoritative room state arrived.
    const previousState = { ...this.state };
    this.state.phase = 'FFF_ANNOUNCEMENT';
    this.state.timer_active = false;
    this.state.timer_end_timestamp = null;
    this.stopTimer();
    audioManager.stopAllBGM();
    audioManager.play('question_reveal');
    this.localStateRevision += 1;
    this.saveToStorage();
    this.notify();
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
    const actionRevision = this.localStateRevision;
    this.fffAnnouncementWrite = this.runHostRoomAction('FFF_ANNOUNCEMENT', {
      fff_index: this.state.current_fff_index,
      group_number: this.state.current_group,
    }, false).then((result) => {
      if (this.localStateRevision !== actionRevision || this.state.phase !== 'FFF_ANNOUNCEMENT') return;
      this.state = result.state as GameState;
      this.contestants = result.contestants as Contestant[];
      this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants, server_now: result.server_now }, 'HOST', undefined, false);
    }).catch(() => {
      if (this.localStateRevision === actionRevision && this.state.phase === 'FFF_ANNOUNCEMENT') {
        this.state = previousState;
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
      }
      console.warn('[FFF] The announcement could not be saved to the room.');
    });
  }

  private startTimer(seconds: number) {
    this.stopTimer();
    this.state.timer_seconds = seconds;
    this.state.timer_active = true;
    if (!this.state.timer_end_timestamp) {
      this.state.timer_end_timestamp = this.getServerNow() + seconds * 1000;
    }

    this.timerInterval = setInterval(() => {
      if (!this.state.timer_active) {
        this.stopTimer();
        return;
      }

      if (this.state.timer_end_timestamp) {
        const remaining = this.getRemainingSeconds(this.state.timer_end_timestamp);
        this.state.timer_seconds = remaining;
      } else {
        this.state.timer_seconds = Math.max(0, this.state.timer_seconds - 1);
      }

      if (this.state.timer_seconds <= 0) {
        this.state.timer_seconds = 0;
        this.state.timer_active = false;
        this.stopTimer();
        audioManager.stop('clock_tick');

        if (this.state.phase === 'FFF_ACTIVE') {
          if (this.authenticatedRole !== 'GUEST') this.hostLockFFF();
          else {
            this.saveToStorage();
            this.notify();
          }
        } else if (this.state.phase === 'QUESTION_ACTIVE' && !this.state.is_locked) {
          if (this.state.selected_option) {
            this.state.is_locked = true;
            this.state.phase = 'ANSWER_LOCKED';
            audioManager.play('answer_lock');
          } else {
            audioManager.play('wrong_answer');
          }
          this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
        }
      } else {
        this.saveToStorage();
        this.notify();
      }
    }, 1000);
  }

  private stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  public async hostStartFFF() {
    if (this.fffStartPending) return;
    this.fffStartPending = true;
    await this.fffAnnouncementWrite;
    if (this.state.phase !== 'FFF_ANNOUNCEMENT') {
      this.fffStartPending = false;
      return;
    }
    const requestStartedAt = Date.now();
    let serverStartTime: number;
    let serverDeadline: number;
    let serverNow: number;
    try {
      const response = await fetch('/api/fff/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room_pin: this.roomPin, fff_index: this.state.current_fff_index, group_number: this.state.current_group }),
      });
      const result = await response.json();
      if (!response.ok || !result.success ||
          !Number.isFinite(result.server_start_time) || !Number.isFinite(result.server_deadline) ||
          !Number.isFinite(result.server_now)) {
        console.warn('[FFF] Server did not start the round; local countdown was not started.');
        this.fffStartPending = false;
        return;
      }
      const responseReceivedAt = Date.now();
      serverStartTime = result.server_start_time;
      serverDeadline = result.server_deadline;
      serverNow = result.server_now;
      this.serverClockOffsetMs = serverNow - (requestStartedAt + responseReceivedAt) / 2;
    } catch {
      console.warn('[FFF] Server could not start the round; local countdown was not started.');
      this.fffStartPending = false;
      return;
    }
    this.fffStartPending = false;

    this.state.phase = 'FFF_ACTIVE';
    this.fffStartTime = serverStartTime;
    this.state.timer_end_timestamp = serverDeadline;
    this.state.timer_active = true;
    this.startTimer(this.getRemainingSeconds(serverDeadline));

    // Reset previous FFF results for active group
    this.contestants = this.contestants.map((c) => {
      if (c.group === this.state.current_group && c.status === 'ELIGIBLE_FOR_FFF') {
        return { ...c, status: 'IN_FFF', last_fff_result: undefined };
      }
      return c;
    });

    audioManager.play('fff_start');
    audioManager.play('clock_tick');
    this.broadcast('STATE_SYNC', {
      state: this.state,
      contestants: this.contestants,
      server_now: serverNow,
      server_start_time: serverStartTime,
    });
  }

  public hostLockFFF() {
    if (this.state.phase !== 'FFF_ACTIVE') return;
    this.stopTimer();
    this.state.phase = 'FFF_LOCKED';
    this.state.timer_active = false;
    this.state.timer_end_timestamp = null;
    audioManager.stop('clock_tick');
    audioManager.play('answer_lock');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
    const actionRevision = this.localStateRevision;
    this.fffLockWrite = this.runHostRoomAction('LOCK_FFF', {}, false).then((result) => {
      if (this.localStateRevision !== actionRevision || this.state.phase !== 'FFF_LOCKED') return;
      this.state = result.state as GameState;
      this.contestants = result.contestants as Contestant[];
      this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants, server_now: result.server_now }, 'HOST', undefined, false);
    }).catch(() => {
      console.warn('[FFF] The submission lock could not be saved to the room.');
    });
  }

  public async hostRevealFFFLeaderboard() {
    await this.fffLockWrite;
    if (this.state.phase !== 'FFF_LOCKED') return;
    try {
      const response = await fetch('/api/room/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REVEAL_FFF_LEADERBOARD' }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error('Unable to reveal FFF results.');
      this.stopTimer();
      this.state = result.state as GameState;
      this.contestants = result.contestants as Contestant[];
      audioManager.play(this.state.active_contestant_id ? 'fff_winner' : 'wrong_answer');
      this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
    } catch {
      console.warn('[FFF] Server could not reveal the results.');
    }
  }

  public async hostInviteFFFWinner(contestantId: string) {
    try {
      const response = await fetch('/api/room/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'INVITE_FFF_WINNER', payload: { contestant_id: contestantId } }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error('Unable to invite the FFF winner.');
      this.state = result.state as GameState;
      this.contestants = result.contestants as Contestant[];
      this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
    } catch {
      console.warn('[FFF] The winner invitation could not be sent.');
    }
  }

  public async hostShowQuestion() {
    if (this.state.phase !== 'CONTESTANT_INTRO' && this.state.phase !== 'ANSWER_LOCKED') return;
    const previousState = { ...this.state };
    const requestedQuestionIndex = this.state.phase === 'CONTESTANT_INTRO'
      ? 0
      : this.state.current_question_index + 1;
    if (requestedQuestionIndex > 4) return;

    // Show and broadcast the question immediately. The server still validates
    // progression and supplies the canonical timer deadline in the background.
    this.state = {
      ...this.state,
      phase: 'QUESTION_ACTIVE',
      current_question_index: requestedQuestionIndex,
      selected_option: null,
      is_locked: false,
      is_revealed: false,
      host_revealed_result: false,
      eliminated_options: [],
      timer_seconds: 45,
      timer_active: true,
      timer_end_timestamp: this.getServerNow() + 45_000,
    };
    // Update the host immediately; the same index is sent to guests before the
    // server round trip so both screens switch together without waiting on API latency.
    this.localStateRevision += 1;
    this.saveToStorage();
    this.notify();
    this.startTimer(45);
    audioManager.stopAllBGM();
    audioManager.play('question_reveal');
    setTimeout(() => {
      if (this.state.phase === 'QUESTION_ACTIVE') {
        audioManager.play('suspense_loop');
        audioManager.play('clock_tick');
      }
    }, 800);

    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
    const actionRevision = this.localStateRevision;

    try {
      const result = await this.runHostRoomAction('SHOW_QUESTION', { question_index: requestedQuestionIndex }, false);
      // A later host action wins over this response; never let a stale network
      // reply move the room backwards.
      if (this.localStateRevision !== actionRevision || this.state.phase !== 'QUESTION_ACTIVE' ||
          this.state.current_question_index !== requestedQuestionIndex) return;
      const canonical = result.state as GameState;
      this.state.timer_end_timestamp = canonical.timer_end_timestamp;
      this.state.timer_seconds = this.getRemainingSeconds(canonical.timer_end_timestamp || this.getServerNow());
      this.startTimer(this.state.timer_seconds);
      this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants, server_now: result.server_now }, 'HOST', undefined, false);
    } catch {
      if (this.localStateRevision === actionRevision && this.state.phase === 'QUESTION_ACTIVE' &&
          this.state.current_question_index === requestedQuestionIndex) {
        this.stopTimer();
        this.state = previousState;
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
      }
      console.warn('[Hot Seat] The server could not show the question.');
    }
  }

  public hostToggleTimer() {
    this.state.timer_active = !this.state.timer_active;
    if (this.state.timer_active) {
      const remaining = this.state.timer_seconds > 0 ? this.state.timer_seconds : 45;
      this.state.timer_end_timestamp = this.getServerNow() + remaining * 1000;
      this.startTimer(remaining);
      audioManager.play('clock_tick');
    } else {
      if (this.state.timer_end_timestamp) {
        this.state.timer_seconds = this.getRemainingSeconds(this.state.timer_end_timestamp);
      }
      this.state.timer_end_timestamp = null;
      this.stopTimer();
      audioManager.stop('clock_tick');
    }
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostResetTimer(seconds: number = 45) {
    this.state.timer_seconds = seconds;
    this.state.timer_end_timestamp = this.getServerNow() + seconds * 1000;
    if (this.state.timer_active) {
      this.startTimer(seconds);
    }
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostRevealAnswer(): Promise<boolean> {
    return this.hostConfirmAnswer();
  }

  public async hostNextQuestion() {
    if (this.state.phase !== 'ANSWER_LOCKED' || !this.state.is_revealed) return;
    // The answer reveal is optimistic. Wait for its server verification before
    // advancing, otherwise a fast host click can race the CONFIRM_ANSWER request.
    await this.hostAnswerWrite;
    if (this.state.phase !== 'ANSWER_LOCKED') return;
    if (this.state.current_question_index < 4) {
      // hostShowQuestion performs the single increment from the locked index.
      await this.hostShowQuestion();
    } else {
      const previousState = { ...this.state };
      const previousContestants = this.contestants.map((contestant) => ({ ...contestant }));
      this.state.phase = 'ROUND_COMPLETE';
      audioManager.stopAllBGM();
      audioManager.play('prize_milestone');

      this.contestants = this.contestants.map((c) => {
        if (c.id === this.state.active_contestant_id) {
          return { ...c, status: 'COMPLETED' };
        }
        return c;
      });

      const remainingInGroup = this.contestants.filter(
        (c) => c.group === this.state.current_group && c.status !== 'COMPLETED'
      );

      if (remainingInGroup.length === 0) {
        if (this.state.current_group < 4) {
          this.state.current_group = (this.state.current_group + 1) as 1 | 2 | 3 | 4;
          this.contestants = this.contestants.map((c) => {
            if (c.group === this.state.current_group) {
              return { ...c, status: 'ELIGIBLE_FOR_FFF' };
            }
            return c;
          });
        } else {
          this.state.phase = 'FINAL_RESULTS';
        }
      }

      this.localStateRevision += 1;
      this.saveToStorage();
      this.notify();
      this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
      try {
        const result = await this.runHostRoomAction('NEXT_QUESTION', {}, false);
        this.state = result.state as GameState;
        this.contestants = result.contestants as Contestant[];
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants, server_now: result.server_now }, 'HOST', undefined, false);
      } catch {
        this.state = previousState;
        this.contestants = previousContestants;
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
        console.warn('[Hot Seat] The round could not be completed on the server.');
      }
    }
  }

  public hostTrigger5050() {
    const currentQ = this.getCurrentQuestion();
    if (!currentQ || this.state.eliminated_options.length > 0) return;

    const incorrectOptions = (['A', 'B', 'C', 'D'] as OptionKey[]).filter(
      (opt) => opt !== currentQ.correct_option
    );

    const shuffled = incorrectOptions.sort(() => 0.5 - Math.random());
    const toEliminate = shuffled.slice(0, 2);

    this.state.eliminated_options = toEliminate;

    if (this.state.active_contestant_id) {
      this.contestants = this.contestants.map((c) => {
        if (c.id === this.state.active_contestant_id) {
          return {
            ...c,
            lifelines_used: { ...c.lifelines_used, fifty_fifty: true },
          };
        }
        return c;
      });
    }

    audioManager.play('fifty_fifty');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostTriggerCallFriend() {
    const currentQ = this.getCurrentQuestion();
    if (!currentQ) return;

    if (this.state.active_contestant_id) {
      this.contestants = this.contestants.map((c) => {
        if (c.id === this.state.active_contestant_id) {
          return {
            ...c,
            lifelines_used: { ...c.lifelines_used, phone_friend: true },
          };
        }
        return c;
      });
    }

    this.state.call_friend = {
      active: true,
      phase: 'DIALING',
      friend_name: 'Dr. Ramesh Sundaram',
      friend_avatar: '👨‍🏫',
      friend_occupation: 'Senior Academician',
      suggested_option: currentQ.correct_option,
      confidence_percent: 85,
      advice_text: `I'm fairly confident it is option ${currentQ.correct_option}. That aligns with the historical facts.`,
      timer_seconds: 30,
    };

    audioManager.play('phone_dialing');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });

    setTimeout(() => {
      if (this.state.call_friend.active) {
        this.state.call_friend.phase = 'RINGING';
        audioManager.play('phone_ring');
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
      }
    }, 1500);

    setTimeout(() => {
      if (this.state.call_friend.active) {
        audioManager.stop('phone_ring');
        this.state.call_friend.phase = 'CONNECTED';
        audioManager.play('question_reveal');
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
      }
    }, 4500);
  }

  public hostDismissCallFriend() {
    audioManager.stop('phone_ring');
    this.state.call_friend.active = false;
    this.state.call_friend.phase = 'ENDED';
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public async hostResetGame() {
    if (this.authenticatedRole === 'HOST') {
      // Ignore any server hydration that began before this reset request.
      this.localStateRevision += 1;
      this.stopTimer();
      audioManager.stopAll();
      try {
        await this.runHostRoomAction('RESET_GAME');
      } catch {
        console.warn('[SyncEngine] Session reset could not be saved.');
      }
      return;
    }

    // Invalidate any server hydration started before the reset click.
    this.localStateRevision += 1;
    this.stopTimer();
    const nextCycleSeed = nextQuestionCycleSeed(this.state.current_fff_index);
    this.state = this.getInitialState();
    this.state.current_fff_index = nextCycleSeed;
    this.contestants = INITIAL_CONTESTANTS.map((contestant) => ({ ...contestant }));
    audioManager.stopAll();
    this.saveToStorage();
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  // --- Host Hot Seat Actions ---

  private async runHostRoomAction(action: string, payload: Record<string, unknown> = {}, applyServerState = true) {
    this.hostActionPending += 1;
    try {
      // Drain older optimistic snapshots before sending an authoritative action.
      // Otherwise an in-flight /api/room/state POST can land after the action
      // response and roll the room back to its previous phase.
      await this.serverStateWrite;
      const requestStartedAt = Date.now();
      const response = await fetch('/api/room/action', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ action, payload }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || `Host action failed: ${action}`);
      }

      const responseReceivedAt = Date.now();
      if (Number.isFinite(result.server_now)) {
        this.serverClockOffsetMs = result.server_now - (requestStartedAt + responseReceivedAt) / 2;
      }
      if (applyServerState) {
        this.state = result.state as GameState;
        this.contestants = result.contestants as Contestant[];
        if (!this.state.timer_active) this.stopTimer();
        else if (this.state.timer_end_timestamp && !this.timerInterval) {
          this.startTimer(this.getRemainingSeconds(this.state.timer_end_timestamp));
        }
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants, server_now: result.server_now });
      }
      return result;
    } finally {
      this.hostActionPending = Math.max(0, this.hostActionPending - 1);
    }
  }

  public async hostSelectOption(option: OptionKey) {
    if (this.state.is_locked || !['A', 'B', 'C', 'D'].includes(option)) return;
    this.state.selected_option = option;
    this.state.phase = 'ANSWER_SELECTED';
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
    audioManager.play('answer_select');
    // Keep saves in click order so a fast confirm cannot be overwritten by an
    // earlier SELECT_OPTION request that finishes late.
    this.hostSelectionWrite = this.hostSelectionWrite
      .then(async () => { await this.runHostRoomAction('SELECT_OPTION', { option }, false); })
      .catch(() => console.warn('[Hot Seat] Host answer selection was not saved.'));
  }

  public async hostConfirmAnswer(): Promise<boolean> {
    if (!this.state.selected_option) return false;
    if (this.state.is_locked && this.state.phase === 'ANSWER_LOCKED') {
      try {
        const result = await this.runHostRoomAction('CONFIRM_ANSWER', { option: this.state.selected_option });
        return result.answer_registered === true;
      } catch {
        return false;
      }
    }
    if (this.state.is_locked) return false;
    const selectedOption = this.state.selected_option;
    const timerDeadline = this.state.timer_end_timestamp;
    this.state.is_locked = true;
    this.state.phase = 'ANSWER_LOCKED';
    this.state.is_revealed = true;
    this.state.host_revealed_result = true;
    this.state.timer_active = false;
    this.state.timer_end_timestamp = null;
    this.stopTimer();
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants }, 'HOST', undefined, false);
    audioManager.stop('suspense_loop');
    audioManager.stop('clock_tick');
    audioManager.play('answer_lock');
    let answerRegistered = false;
    this.hostAnswerWrite = (async () => {
      try {
        await this.hostSelectionWrite;
        const result = await this.runHostRoomAction('CONFIRM_ANSWER', { option: selectedOption });
        audioManager.play(result.answer_result ? 'correct_answer' : 'wrong_answer');
        answerRegistered = result.answer_registered === true;
      } catch {
        this.state.is_locked = false;
        this.state.phase = 'ANSWER_SELECTED';
        this.state.is_revealed = false;
        this.state.host_revealed_result = false;
        this.state.timer_end_timestamp = timerDeadline;
        this.state.timer_active = Boolean(timerDeadline && this.getRemainingSeconds(timerDeadline) > 0);
        if (this.state.timer_active && timerDeadline) this.startTimer(this.getRemainingSeconds(timerDeadline));
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
        console.warn('[Hot Seat] The host answer could not be confirmed.');
      }
    })();
    await this.hostAnswerWrite;
    return answerRegistered;
  }

  // --- Contestant Name Management ---

  public hostUpdateContestantName(contestantId: string, newName: string): boolean {
    const trimmed = newName.trim();
    if (!trimmed || trimmed.length < 2 || trimmed.length > 50) return false;

    const idx = this.contestants.findIndex((c) => c.id === contestantId);
    if (idx === -1) return false;

    this.contestants[idx] = {
      ...this.contestants[idx],
      name: trimmed,
    };

    this.saveToStorage();
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });

    // Inform backend if route available
    fetch('/api/room/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'UPDATE_CONTESTANT_NAME', payload: { contestant_id: contestantId, name: trimmed } }),
    }).catch(() => {});

    return true;
  }

  public hostBulkUpdateContestantNames(namesMap: Record<string, string>): boolean {
    let updatedCount = 0;
    this.contestants = this.contestants.map((c) => {
      const candidate = namesMap[c.id];
      if (candidate && candidate.trim().length >= 2 && candidate.trim().length <= 50) {
        updatedCount++;
        return { ...c, name: candidate.trim() };
      }
      return c;
    });

    if (updatedCount > 0) {
      this.saveToStorage();
      this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
      return true;
    }
    return false;
  }

  public hostResetDefaultContestantNames(): void {
    const defaultNameMap = new Map(INITIAL_CONTESTANTS.map((c) => [c.id, c.name]));
    this.contestants = this.contestants.map((c) => ({
      ...c,
      name: defaultNameMap.get(c.id) || c.name,
    }));

    this.saveToStorage();
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  // --- Guest Actions (Strict Permission Enforced) ---

  public async guestSelectOption(option: OptionKey, playerId: string): Promise<boolean> {
    void option;
    void playerId;
    console.warn('[Security] Guest answer selection is disabled outside FFF.');
    return false;
  }

  public guestLockAnswer(playerId: string) {
    console.warn(`[Security] Unauthorized answer lock attempt by guest ${playerId} blocked.`);
    return false;
  }

  public async guestSubmitFFF(order: OptionKey[], playerId: string): Promise<boolean> {
    if (this.state.phase !== 'FFF_ACTIVE') {
      console.warn(`[FFF] Submission rejected: current phase is not FFF_ACTIVE (${this.state.phase})`);
      return false;
    }

    const contestant = this.contestants.find((c) => c.id === playerId);
    if (!contestant || contestant.group !== this.state.current_group || contestant.status !== 'IN_FFF') {
      console.warn(`[FFF] Submission rejected: contestant ${playerId} is not eligible for the active group ${this.state.current_group}`);
      return false;
    }

    if (contestant.last_fff_result) {
      console.warn(`[FFF] Duplicate submission rejected for contestant ${playerId}`);
      return false;
    }

    // Deadline validation (45s countdown + 1.5s network grace period)
    if (this.state.timer_end_timestamp && this.getServerNow() > this.state.timer_end_timestamp + 1500) {
      console.warn(`[FFF] Submission rejected: received after countdown deadline`);
      return false;
    }

    // The server owns the answer key and the timer. Never broadcast a client
    // guess: it can differ from the active round after reconnects or stale state.
    try {
      const response = await fetch('/api/fff/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        console.warn('[FFF] Submission was not accepted:', result.error || response.statusText);
        return false;
      }

      const submission: FFFSubmission = {
        player_id: playerId,
        player_name: contestant.name,
        submitted_order: order,
        time_taken_ms: result.time_taken_ms,
        is_correct: result.is_correct,
      };
      const idx = this.contestants.findIndex((c) => c.id === playerId);
      if (idx !== -1) {
        this.contestants[idx] = { ...this.contestants[idx], last_fff_result: submission };
      }
      this.saveToStorage();
      this.notify();
      audioManager.play('answer_lock');
      this.broadcast('FFF_SUBMIT', submission as unknown as Record<string, unknown>, 'GUEST', playerId);
      return true;
    } catch (error) {
      console.warn('[FFF] Submission could not reach the server.', error);
      return false;
    }
  }

  // --- Getters & Queries ---

  public getState(): GameState {
    return this.state;
  }

  public getContestants(): Contestant[] {
    return this.contestants;
  }

  public getActiveContestant(): Contestant | null {
    if (!this.state.active_contestant_id) return null;
    return this.contestants.find((c) => c.id === this.state.active_contestant_id) || null;
  }

  public getCurrentQuestion(): Question | null {
    if (!['QUESTION_ACTIVE', 'ANSWER_SELECTED', 'ANSWER_LOCKED', 'ANSWER_REVEAL'].includes(this.state.phase)) return null;
    const active = this.getActiveContestant();
    if (!active) return null;
    const setNum = active.assigned_set;
    const qNum = this.state.current_question_index + 1;
    if (this.serverQuestion?.guest_set === setNum && this.serverQuestion.question_number === qNum) {
      return this.serverQuestion;
    }
    const candidates = (questionsData as Question[]).filter(
      (q) => q.guest_set === setNum && q.question_number === qNum
    );
    const preferredType = qNum === 3 ? 'visual' : qNum === 5 ? 'audio' : 'regular';
    const typedCandidates = candidates.filter((question) => (question.type || 'regular') === preferredType);
    const questionCandidates = typedCandidates.length ? typedCandidates : candidates;
    if (!questionCandidates.length) return null;
    const cycle = Math.abs(this.state.current_fff_index + setNum + qNum) % questionCandidates.length;
    return questionCandidates[cycle];
  }

  public getCurrentFFFQuestion(): FFFQuestion {
    const pool = fffQuestionsData as FFFQuestion[];
    return pool[this.state.current_fff_index % pool.length];
  }

  // Sanitized payload for guest screens (strips answer keys and private descriptions!)
  public getGuestSanitizedQuestion(): Omit<Question, 'correct_option' | 'explanation' | 'source_url' | 'audio_description'> | null {
    const q = this.getCurrentQuestion();
    if (!q) return null;
    return {
      id: q.id,
      guest_set: q.guest_set,
      question_number: q.question_number,
      difficulty: q.difficulty,
      category: q.category,
      question: q.question,
      question_hi: q.question_hi,
      options: q.options,
      options_hi: q.options_hi,
      verified: q.verified,
      type: q.type || 'regular',
      audio_category: q.audio_category,
      audio_file: q.audio_file,
      replay_limit: q.replay_limit || 2,
      image_file: q.image_file,
      image_caption: q.image_caption,
      source_info: q.source_info,
    };
  }
}

export const syncEngine = new SyncEngine();

if (typeof window !== 'undefined') {
  (window as any).__KBC_SYNC__ = syncEngine;
}
