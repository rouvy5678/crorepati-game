// src/utils/syncEngine.ts
import { GameState, Contestant, Question, FFFQuestion, FFFSubmission, OptionKey } from '@/types/game';
import questionsData from '@/data/questions.json';
import fffQuestionsData from '@/data/fffQuestions.json';
import { INITIAL_CONTESTANTS } from '@/data/initialContestants';
import { audioManager } from './audioManager';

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

export class SyncEngine {
  private channel: BroadcastChannel | null = null;
  private listeners: Set<(state: GameState, contestants: Contestant[]) => void> = new Set();
  private state: GameState;
  private contestants: Contestant[];
  private roomPin: string = '7860';
  private fffStartTime: number = 0;
  private timerInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.state = this.getInitialState();
    this.contestants = [...INITIAL_CONTESTANTS];

    if (typeof window !== 'undefined') {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = (event: MessageEvent<GameEventPayload>) => {
          this.handleIncomingEvent(event.data);
        };
      } catch (e) {
        console.warn('BroadcastChannel not supported in this environment', e);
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
      timer_seconds: 30,
      timer_active: false,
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
        const remaining = Math.max(0, Math.ceil((this.state.timer_end_timestamp - Date.now()) / 1000));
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

  private broadcast(type: string, data: Record<string, unknown>, sender_role: 'HOST' | 'GUEST' = 'HOST', sender_id?: string) {
    const payload: GameEventPayload = {
      type,
      room_pin: this.roomPin,
      sender_role,
      sender_id,
      timestamp: Date.now(),
      data,
    };

    if (this.channel) {
      this.channel.postMessage(payload);
    }
    this.saveToStorage();
    this.notify();
  }

  private handleIncomingEvent(payload: GameEventPayload) {
    if (payload.room_pin !== this.roomPin) return;

    switch (payload.type) {
      case 'STATE_SYNC': {
        const incomingState = payload.data.state as GameState;
        this.state = { ...incomingState, last_updated_at: payload.timestamp };
        if (payload.data.contestants) {
          this.contestants = payload.data.contestants as Contestant[];
        }
        if (!this.state.timer_active) {
          this.stopTimer();
        }
        break;
      }

      case 'TIMER_TICK': {
        const sec = payload.data.timer_seconds as number;
        if (typeof sec === 'number') {
          this.state.timer_seconds = sec;
          if (payload.data.timer_end_timestamp) {
            this.state.timer_end_timestamp = payload.data.timer_end_timestamp as number;
          }
          this.saveToStorage();
          this.notify();
        }
        break;
      }

      case 'FFF_SUBMIT': {
        const submission = payload.data as unknown as FFFSubmission;
        if (this.state.phase !== 'FFF_ACTIVE' && this.state.phase !== 'FFF_LOCKED') {
          console.warn('[FFF] Received submission outside FFF phase');
          return;
        }

        const currentFFF = (fffQuestionsData as FFFQuestion[])[this.state.current_fff_index] || (fffQuestionsData as FFFQuestion[])[0];
        const isCorrect = JSON.stringify(submission.submitted_order) === JSON.stringify(currentFFF.correct_order);

        // Update contestant record if not already recorded (atomic single submission rule)
        const idx = this.contestants.findIndex((c) => c.id === submission.player_id);
        if (idx !== -1 && !this.contestants[idx].last_fff_result) {
          this.contestants[idx] = {
            ...this.contestants[idx],
            last_fff_result: {
              ...submission,
              is_correct: isCorrect,
            },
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
        } else {
          console.warn('[Security] Unauthorized ANSWER_SELECT from non-host rejected');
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
        } else {
          console.warn('[Security] Unauthorized ANSWER_LOCK from non-host rejected');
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

  public hostStartGame() {
    this.state.phase = 'SELECTING_CONTESTANT';
    audioManager.play('intro');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostTriggerFFFAnnouncement() {
    this.state.phase = 'FFF_ANNOUNCEMENT';
    audioManager.stopAllBGM();
    audioManager.play('question_reveal');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  private startTimer(seconds: number) {
    this.stopTimer();
    this.state.timer_seconds = seconds;
    this.state.timer_active = true;
    this.state.timer_end_timestamp = Date.now() + seconds * 1000;

    this.timerInterval = setInterval(() => {
      if (!this.state.timer_active) {
        this.stopTimer();
        return;
      }

      if (this.state.timer_end_timestamp) {
        const remaining = Math.max(0, Math.ceil((this.state.timer_end_timestamp - Date.now()) / 1000));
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
          this.hostLockFFF();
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
        this.broadcast('TIMER_TICK', {
          timer_seconds: this.state.timer_seconds,
          timer_end_timestamp: this.state.timer_end_timestamp,
        });
      }
    }, 1000);
  }

  private stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  public hostStartFFF() {
    this.state.phase = 'FFF_ACTIVE';
    this.fffStartTime = Date.now();
    this.startTimer(30);

    // Reset previous FFF results for active group
    this.contestants = this.contestants.map((c) => {
      if (c.group === this.state.current_group && c.status === 'ELIGIBLE_FOR_FFF') {
        return { ...c, status: 'IN_FFF', last_fff_result: undefined };
      }
      return c;
    });

    audioManager.play('fff_start');
    audioManager.play('clock_tick');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostLockFFF() {
    this.stopTimer();
    this.state.phase = 'FFF_LOCKED';
    this.state.timer_active = false;
    audioManager.stop('clock_tick');
    audioManager.play('answer_lock');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostRevealFFFLeaderboard() {
    this.stopTimer();
    this.state.phase = 'FFF_LEADERBOARD';

    // Find the winner: correct order + lowest time_taken_ms
    const eligibleSubmissions = this.contestants
      .filter((c) => c.group === this.state.current_group && c.last_fff_result?.is_correct)
      .map((c) => c.last_fff_result!)
      .sort((a, b) => a.time_taken_ms - b.time_taken_ms);

    if (eligibleSubmissions.length > 0) {
      const winnerId = eligibleSubmissions[0].player_id;
      this.contestants = this.contestants.map((c) => {
        if (c.id === winnerId) {
          return { ...c, status: 'FFF_WINNER' };
        }
        if (c.group === this.state.current_group && c.status === 'IN_FFF') {
          return { ...c, status: 'ELIGIBLE_FOR_FFF' };
        }
        return c;
      });
      this.state.active_contestant_id = winnerId;
      audioManager.play('fff_winner');
    } else {
      // No correct submissions, restore eligible status
      this.contestants = this.contestants.map((c) => {
        if (c.group === this.state.current_group && c.status === 'IN_FFF') {
          return { ...c, status: 'ELIGIBLE_FOR_FFF' };
        }
        return c;
      });
      audioManager.play('wrong_answer');
    }

    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostBringToHotSeat(contestantId: string) {
    this.stopTimer();
    this.state.active_contestant_id = contestantId;
    this.state.phase = 'CONTESTANT_INTRO';
    this.state.current_question_index = 0;
    this.state.selected_option = null;
    this.state.is_locked = false;
    this.state.is_revealed = false;
    this.state.eliminated_options = [];
    this.state.host_revealed_result = false;

    this.contestants = this.contestants.map((c) => {
      if (c.id === contestantId) {
        return { ...c, status: 'ON_HOT_SEAT' };
      }
      return c;
    });

    audioManager.stopAllBGM();
    audioManager.play('contestant_entry');
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostShowQuestion() {
    this.state.phase = 'QUESTION_ACTIVE';
    this.state.selected_option = null;
    this.state.is_locked = false;
    this.state.is_revealed = false;
    this.state.host_revealed_result = false;
    this.state.eliminated_options = [];
    this.startTimer(45);

    audioManager.stopAllBGM();
    audioManager.play('question_reveal');
    setTimeout(() => {
      audioManager.play('suspense_loop');
      audioManager.play('clock_tick');
    }, 800);

    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostToggleTimer() {
    this.state.timer_active = !this.state.timer_active;
    if (this.state.timer_active) {
      this.startTimer(this.state.timer_seconds > 0 ? this.state.timer_seconds : 45);
      audioManager.play('clock_tick');
    } else {
      this.stopTimer();
      audioManager.stop('clock_tick');
    }
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostResetTimer(seconds: number = 45) {
    if (this.state.timer_active) {
      this.startTimer(seconds);
    } else {
      this.state.timer_seconds = seconds;
      this.state.timer_end_timestamp = Date.now() + seconds * 1000;
    }
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  public hostRevealAnswer() {
    this.stopTimer();
    this.state.phase = 'ANSWER_REVEAL';
    this.state.is_revealed = true;
    this.state.host_revealed_result = true;
    this.state.timer_active = false;

    audioManager.stop('suspense_loop');
    audioManager.stop('clock_tick');

    const currentQ = this.getCurrentQuestion();
    const isCorrect = this.state.selected_option === currentQ?.correct_option;

    if (isCorrect) {
      audioManager.play('correct_answer');
      // Update contestant score
      const prizeAmounts = [1000, 2000, 5000, 10000, 20000, 50000, 100000];
      const winAmount = prizeAmounts[this.state.current_question_index] || 1000;
      this.updateActiveContestantScore(winAmount, true);
    } else {
      audioManager.play('wrong_answer');
      this.updateActiveContestantScore(0, false);
    }

    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  private updateActiveContestantScore(amount: number, isCorrect: boolean) {
    if (!this.state.active_contestant_id) return;
    const currentQ = this.getCurrentQuestion();

    this.contestants = this.contestants.map((c) => {
      if (c.id === this.state.active_contestant_id) {
        return {
          ...c,
          score: isCorrect ? Math.max(c.score, amount) : c.score,
          questions_completed: c.questions_completed + 1,
          answers_history: [
            ...c.answers_history,
            {
              question_id: currentQ?.id || '',
              question_number: this.state.current_question_index + 1,
              submitted_option: this.state.selected_option || 'A',
              is_correct: isCorrect,
              time_taken_ms: 0,
            },
          ],
        };
      }
      return c;
    });
  }

  public hostNextQuestion() {
    if (this.state.current_question_index < 6) {
      this.state.current_question_index += 1;
      this.hostShowQuestion();
    } else {
      // Hot seat completed! Mark contestant COMPLETED
      this.state.phase = 'ROUND_COMPLETE';
      audioManager.stopAllBGM();
      audioManager.play('prize_milestone');

      this.contestants = this.contestants.map((c) => {
        if (c.id === this.state.active_contestant_id) {
          return { ...c, status: 'COMPLETED' };
        }
        return c;
      });

      // Check if all group members are completed
      const remainingInGroup = this.contestants.filter(
        (c) => c.group === this.state.current_group && c.status !== 'COMPLETED'
      );

      if (remainingInGroup.length === 0) {
        if (this.state.current_group < 4) {
          this.state.current_group = (this.state.current_group + 1) as 1 | 2 | 3 | 4;
          // Set new group eligible
          this.contestants = this.contestants.map((c) => {
            if (c.group === this.state.current_group) {
              return { ...c, status: 'ELIGIBLE_FOR_FFF' };
            }
            return c;
          });
        } else {
          // All 4 groups finished!
          this.state.phase = 'FINAL_RESULTS';
          audioManager.play('final_winner');
        }
      }

      this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
    }
  }

  // --- Two Lifelines ---

  public hostTrigger5050() {
    const currentQ = this.getCurrentQuestion();
    if (!currentQ || this.state.eliminated_options.length > 0) return;

    const incorrectOptions = (['A', 'B', 'C', 'D'] as OptionKey[]).filter(
      (opt) => opt !== currentQ.correct_option
    );

    // Shuffle and pick 2 to eliminate
    const shuffled = incorrectOptions.sort(() => 0.5 - Math.random());
    const toEliminate = shuffled.slice(0, 2);

    this.state.eliminated_options = toEliminate;

    // Mark lifeline used on active contestant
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

    // Mark lifeline used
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

    // Transition to ringing after 1.5s
    setTimeout(() => {
      if (this.state.call_friend.active) {
        this.state.call_friend.phase = 'RINGING';
        audioManager.play('phone_ring');
        this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
      }
    }, 1500);

    // Transition to connected after 4.5s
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

  public hostResetGame() {
    this.stopTimer();
    this.state = this.getInitialState();
    this.contestants = [...INITIAL_CONTESTANTS];
    audioManager.stopAll();
    this.saveToStorage();
    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
  }

  // --- Host Hot Seat Actions ---

  public hostSelectOption(option: OptionKey) {
    if (this.state.is_locked) return;
    this.state.selected_option = option;
    this.state.phase = 'ANSWER_SELECTED';
    audioManager.play('answer_select');
    this.broadcast('ANSWER_SELECT', { option }, 'HOST');
  }

  public hostConfirmAnswer() {
    if (!this.state.selected_option || this.state.is_locked) return;
    this.stopTimer();
    this.state.is_locked = true;
    this.state.phase = 'ANSWER_LOCKED';
    this.state.is_revealed = true;
    this.state.host_revealed_result = true;
    this.state.timer_active = false;

    audioManager.stop('suspense_loop');
    audioManager.stop('clock_tick');
    audioManager.play('answer_lock');

    // Canonical server-side answer verification
    const currentQ = this.getCurrentQuestion();
    const isCorrect = !!currentQ && this.state.selected_option === currentQ.correct_option;

    if (isCorrect) {
      audioManager.play('correct_answer');
      const prizeAmounts = [1000, 2000, 5000, 10000, 20000, 50000, 100000];
      const winAmount = prizeAmounts[this.state.current_question_index] || 1000;
      this.updateActiveContestantScore(winAmount, true);
    } else {
      audioManager.play('wrong_answer');
      this.updateActiveContestantScore(0, false);
    }

    this.broadcast('STATE_SYNC', { state: this.state, contestants: this.contestants });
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

  // In Hot Seat, guests are strictly VIEW-ONLY. Host selects and confirms all answers.
  public guestSelectOption(option: OptionKey, playerId: string) {
    console.warn(`[Security] Unauthorized answer selection attempt by guest ${playerId} for option ${option} blocked.`);
    return false;
  }

  public guestLockAnswer(playerId: string) {
    console.warn(`[Security] Unauthorized answer lock attempt by guest ${playerId} blocked.`);
    return false;
  }

  public guestSubmitFFF(order: OptionKey[], playerId: string): boolean {
    if (this.state.phase !== 'FFF_ACTIVE') {
      console.warn(`[FFF] Submission rejected: current phase is not FFF_ACTIVE (${this.state.phase})`);
      return false;
    }

    const contestant = this.contestants.find((c) => c.id === playerId);
    if (!contestant || contestant.group !== this.state.current_group) {
      console.warn(`[FFF] Submission rejected: contestant ${playerId} not in active group ${this.state.current_group}`);
      return false;
    }

    if (contestant.last_fff_result) {
      console.warn(`[FFF] Duplicate submission rejected for contestant ${playerId}`);
      return false;
    }

    // Deadline validation (30s countdown + 1.2s network grace period)
    if (this.state.timer_end_timestamp && Date.now() > this.state.timer_end_timestamp + 1200) {
      console.warn(`[FFF] Submission rejected: received after countdown deadline`);
      return false;
    }

    const elapsed = Math.max(10, Date.now() - (this.fffStartTime || Date.now()));
    const currentFFF = (fffQuestionsData as FFFQuestion[])[this.state.current_fff_index] || (fffQuestionsData as FFFQuestion[])[0];
    const isCorrect = JSON.stringify(order) === JSON.stringify(currentFFF.correct_order);

    const submission: FFFSubmission = {
      player_id: playerId,
      player_name: contestant.name,
      submitted_order: order,
      time_taken_ms: elapsed,
      is_correct: isCorrect,
    };

    // Update contestant in local state immediately
    const idx = this.contestants.findIndex((c) => c.id === playerId);
    if (idx !== -1) {
      this.contestants[idx] = {
        ...this.contestants[idx],
        last_fff_result: submission,
      };
    }

    audioManager.play('answer_lock');
    this.broadcast('FFF_SUBMIT', submission as unknown as Record<string, unknown>, 'GUEST', playerId);
    return true;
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
    const active = this.getActiveContestant();
    if (!active) return null;
    const setNum = active.assigned_set;
    const qNum = this.state.current_question_index + 1;
    const found = (questionsData as Question[]).find(
      (q) => q.guest_set === setNum && q.question_number === qNum
    );
    return found || null;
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
      options: q.options,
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
