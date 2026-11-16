// src/lib/server/gameRepository.ts
import { getSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { GameState, Contestant, Question, FFFQuestion, FFFSubmission, OptionKey } from '@/types/game';
import questionsData from '@/data/questions.json';
import fffQuestionsData from '@/data/fffQuestions.json';
import { INITIAL_CONTESTANTS } from '@/data/initialContestants';

function mayUseLocalFallback(): boolean {
  return process.env.NODE_ENV !== 'production' && !process.env.VERCEL;
}

function requireLocalFallbackAllowed(): void {
  if (!mayUseLocalFallback()) {
    throw new Error('Supabase is unavailable; refusing to use local demo data in production.');
  }
}

// In-memory fallback state when Supabase environment variables are not yet provided
let fallbackRoomState: GameState = {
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

let fallbackContestants: Contestant[] = [...INITIAL_CONTESTANTS];
let fallbackActiveFFFRound: {
  id: string;
  room_pin: string;
  fff_index: number;
  group_number: number;
  question_text: string;
  options: Record<string, string>;
  correct_order: OptionKey[];
  server_start_time: number;
  server_deadline: number;
  status: 'ACTIVE' | 'LOCKED' | 'RESOLVED';
  submissions: Map<string, FFFSubmission>;
} | null = null;

export class GameRepository {
  /**
   * Get active room state
   */
  static async getRoomState(roomPin: string = '7860'): Promise<GameState> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      return fallbackRoomState;
    }

    const { data, error } = await supabase
      .from('game_rooms')
      .select('*')
      .eq('room_pin', roomPin)
      .single();

    if (error) throw new Error(`Unable to load room state: ${error.message}`);
    if (!data) throw new Error('The requested room does not exist.');

    const roomData = data as any;
    return {
      room_id: roomData.id,
      room_pin: roomData.room_pin,
      phase: roomData.phase as any,
      current_group: roomData.current_group as any,
      active_contestant_id: roomData.active_contestant_id,
      current_question_index: roomData.current_question_index,
      current_fff_index: roomData.current_fff_index,
      selected_option: roomData.selected_option as any,
      is_locked: roomData.is_locked,
      is_revealed: roomData.is_revealed,
      host_revealed_result: roomData.host_revealed_result,
      eliminated_options: roomData.eliminated_options as any,
      call_friend: roomData.call_friend as any,
      timer_seconds: roomData.timer_seconds,
      timer_active: roomData.timer_active,
      timer_end_timestamp: roomData.timer_end_timestamp,
      last_updated_at: new Date(roomData.updated_at).getTime(),
    };
  }

  /**
   * Get all contestants for a room
   */
  static async getContestants(roomPin: string = '7860'): Promise<Contestant[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      return fallbackContestants;
    }

    const { data, error } = await supabase
      .from('contestants')
      .select('*')
      .eq('room_pin', roomPin)
      .order('id');

    if (error) throw new Error(`Unable to load contestants: ${error.message}`);
    if (!data) return [];

    return (data as any[]).map((c: any) => ({
      id: c.id,
      name: c.name,
      access_code: c.access_code,
      group: c.group_number as any,
      assigned_set: c.assigned_set,
      status: c.status as any,
      score: c.score,
      questions_completed: c.questions_completed,
      lifelines_used: c.lifelines_used as any,
      answers_history: (c.answers_history as any) || [],
      last_fff_result: (c.last_fff_result as any) || undefined,
    }));
  }

  /**
   * Update room state
   */
  static async updateRoomState(roomPin: string, updates: Partial<GameState>): Promise<GameState> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      fallbackRoomState = { ...fallbackRoomState, ...updates, last_updated_at: Date.now() };
      return fallbackRoomState;
    }

    const dbPayload: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.phase !== undefined) dbPayload.phase = updates.phase;
    if (updates.current_group !== undefined) dbPayload.current_group = updates.current_group;
    if (updates.active_contestant_id !== undefined) dbPayload.active_contestant_id = updates.active_contestant_id;
    if (updates.current_question_index !== undefined) dbPayload.current_question_index = updates.current_question_index;
    if (updates.current_fff_index !== undefined) dbPayload.current_fff_index = updates.current_fff_index;
    if (updates.selected_option !== undefined) dbPayload.selected_option = updates.selected_option;
    if (updates.is_locked !== undefined) dbPayload.is_locked = updates.is_locked;
    if (updates.is_revealed !== undefined) dbPayload.is_revealed = updates.is_revealed;
    if (updates.host_revealed_result !== undefined) dbPayload.host_revealed_result = updates.host_revealed_result;
    if (updates.eliminated_options !== undefined) dbPayload.eliminated_options = updates.eliminated_options;
    if (updates.call_friend !== undefined) dbPayload.call_friend = updates.call_friend;
    if (updates.timer_seconds !== undefined) dbPayload.timer_seconds = updates.timer_seconds;
    if (updates.timer_active !== undefined) dbPayload.timer_active = updates.timer_active;
    if (updates.timer_end_timestamp !== undefined) dbPayload.timer_end_timestamp = updates.timer_end_timestamp;

    const { error } = await (supabase.from('game_rooms') as any).update(dbPayload).eq('room_pin', roomPin);
    if (error) throw new Error(`Unable to persist room state: ${error.message}`);
    return this.getRoomState(roomPin);
  }

  /**
   * Update a contestant name
   */
  static async updateContestantName(roomPin: string, contestantId: string, name: string): Promise<boolean> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      const idx = fallbackContestants.findIndex((c) => c.id === contestantId);
      if (idx !== -1) {
        fallbackContestants[idx] = { ...fallbackContestants[idx], name };
        return true;
      }
      return false;
    }

    const { error } = await (supabase.from('contestants') as any)
      .update({ name, updated_at: new Date().toISOString() })
      .eq('id', contestantId)
      .eq('room_pin', roomPin);

    return !error;
  }

  static async updateContestantStatus(
    roomPin: string,
    contestantId: string,
    status: Contestant['status']
  ): Promise<boolean> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      const idx = fallbackContestants.findIndex((c) => c.id === contestantId);
      if (idx === -1) return false;
      fallbackContestants[idx] = { ...fallbackContestants[idx], status };
      return true;
    }

    const { error } = await (supabase.from('contestants') as any)
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', contestantId)
      .eq('room_pin', roomPin);
    return !error;
  }

  static async updateContestantAnswerProgress(
    roomPin: string,
    contestantId: string,
    score: number,
    questionsCompleted: number,
    answersHistory: Contestant['answers_history']
  ): Promise<boolean> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      const idx = fallbackContestants.findIndex((c) => c.id === contestantId);
      if (idx === -1) return false;
      fallbackContestants[idx] = { ...fallbackContestants[idx], score, questions_completed: questionsCompleted, answers_history: answersHistory };
      return true;
    }

    const { error } = await (supabase.from('contestants') as any)
      .update({ score, questions_completed: questionsCompleted, answers_history: answersHistory, updated_at: new Date().toISOString() })
      .eq('id', contestantId)
      .eq('room_pin', roomPin);
    return !error;
  }

  /**
   * Start FFF round on server with authoritative server timestamps
   */
  static async startFFFRound(roomPin: string, fffIndex: number, groupNumber: number): Promise<{
    roundId: string;
    serverStartTime: number;
    serverDeadline: number;
    question: Omit<FFFQuestion, 'correct_order'>;
  }> {
    const fffPool = fffQuestionsData as FFFQuestion[];
    const canonicalFFF = fffPool[fffIndex % fffPool.length];
    const now = Date.now();
    const deadline = now + 30000; // 30 seconds

    const supabase = getSupabaseServerClient();
    let roundId = `fff_round_${now}`;

    if (supabase) {
      const { data, error } = await (supabase.from('fff_rounds') as any)
        .insert({
          room_pin: roomPin,
          fff_index: fffIndex,
          group_number: groupNumber,
          question_text: canonicalFFF.question,
          options: canonicalFFF.items,
          correct_order: canonicalFFF.correct_order as any,
          server_deadline: new Date(deadline).toISOString(),
          status: 'ACTIVE',
        })
        .select('id')
        .single();

      if (error || !data) throw new Error(`Unable to start FFF round: ${error?.message || 'No database row returned.'}`);
      roundId = (data as any).id;
    } else {
      requireLocalFallbackAllowed();
      fallbackActiveFFFRound = {
        id: roundId,
        room_pin: roomPin,
        fff_index: fffIndex,
        group_number: groupNumber,
        question_text: canonicalFFF.question,
        options: canonicalFFF.items,
        correct_order: canonicalFFF.correct_order,
        server_start_time: now,
        server_deadline: deadline,
        status: 'ACTIVE',
        submissions: new Map(),
      };
    }

    const { correct_order, ...sanitizedFFF } = canonicalFFF;

    return {
      roundId,
      serverStartTime: now,
      serverDeadline: deadline,
      question: sanitizedFFF,
    };
  }

  /**
   * Submit FFF answer with atomic server validation
   */
  static async submitFFFAnswer(
    roomPin: string,
    contestantId: string,
    submittedOrder: OptionKey[]
  ): Promise<{ success: boolean; is_correct?: boolean; time_taken_ms?: number; error?: string }> {
    const supabase = getSupabaseServerClient();

    if (supabase) {
      // Call PostgreSQL atomic security definer function
      const { data, error } = await (supabase as any).rpc('submit_fff_atomic', {
        p_room_pin: roomPin,
        p_contestant_id: contestantId,
        p_submitted_order: submittedOrder as any,
      });

      if (error) {
        return { success: false, error: error.message };
      }
      return data as any;
    }

    // In-memory fallback validation
    if (!fallbackActiveFFFRound || fallbackActiveFFFRound.status !== 'ACTIVE') {
      return { success: false, error: 'No active FFF round in progress' };
    }

    const contestant = fallbackContestants.find((c) => c.id === contestantId);
    if (!contestant || contestant.group !== fallbackActiveFFFRound.group_number) {
      return { success: false, error: 'Contestant not eligible for active FFF group' };
    }

    if (fallbackActiveFFFRound.submissions.has(contestantId)) {
      return { success: false, error: 'Duplicate submission rejected' };
    }

    const now = Date.now();
    if (now > fallbackActiveFFFRound.server_deadline + 1500) {
      return { success: false, error: 'Submission received after deadline' };
    }

    const elapsedMs = Math.max(10, now - fallbackActiveFFFRound.server_start_time);
    const isCorrect = JSON.stringify(submittedOrder) === JSON.stringify(fallbackActiveFFFRound.correct_order);

    const submission: FFFSubmission = {
      player_id: contestantId,
      player_name: contestant.name,
      submitted_order: submittedOrder,
      time_taken_ms: elapsedMs,
      is_correct: isCorrect,
    };

    fallbackActiveFFFRound.submissions.set(contestantId, submission);

    // Update contestant in memory
    const idx = fallbackContestants.findIndex((c) => c.id === contestantId);
    if (idx !== -1) {
      fallbackContestants[idx] = {
        ...fallbackContestants[idx],
        last_fff_result: submission,
      };
    }

    return {
      success: true,
      is_correct: isCorrect,
      time_taken_ms: elapsedMs,
    };
  }

  /**
   * Get current question (Sanitized for Guests; Full for Host)
   */
  static getCurrentQuestion(
    setNum: number,
    questionNumber: number,
    isHost: boolean = false,
    questionCycle: number = 0
  ): any {
    const candidates = (questionsData as Question[]).filter(
      (q) => q.guest_set === setNum && q.question_number === questionNumber
    );
    if (!candidates.length) return null;
    const variantIndex = Math.abs(questionCycle + setNum + questionNumber) % candidates.length;
    const found = candidates[variantIndex];

    if (isHost) {
      return found; // Host gets full question with verification key
    }

    // Guest gets strictly sanitized question (NO correct_option, NO explanation, NO secret titles)
    return {
      id: found.id,
      guest_set: found.guest_set,
      question_number: found.question_number,
      difficulty: found.difficulty,
      category: found.category,
      question: found.question,
      question_hi: found.question_hi,
      options: found.options,
      type: found.type || 'regular',
      audio_category: found.audio_category,
      audio_file: found.audio_file,
      replay_limit: found.replay_limit || 2,
      clue_style: found.clue_style,
      image_file: found.image_file,
      image_full_file: found.image_full_file,
      image_caption: found.image_caption,
      source_info: found.source_info,
      verified: found.verified,
    };
  }
}
