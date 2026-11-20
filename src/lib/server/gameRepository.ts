// src/lib/server/gameRepository.ts
import { getSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { GameState, Contestant, Question, FFFQuestion, FFFSubmission, OptionKey } from '@/types/game';
import questionsData from '@/data/questions.json';
import fffQuestionsData from '@/data/fffQuestions.json';
import { INITIAL_CONTESTANTS } from '@/data/initialContestants';

const bundledQuestions = questionsData as Question[];
const fallbackQuestionOverrides = new Map<string, { question: Question; is_deleted: boolean }>();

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
  timer_seconds: 45,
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

  /** Reset per-session contestant progress while keeping any custom display names. */
  static async resetContestants(roomPin: string): Promise<boolean> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      const defaults = new Map(INITIAL_CONTESTANTS.map((contestant) => [contestant.id, contestant]));
      fallbackContestants = fallbackContestants.map((contestant) => {
        const initial = defaults.get(contestant.id);
        if (!initial) return contestant;
        return {
          ...contestant,
          status: initial.status,
          score: 0,
          questions_completed: 0,
          lifelines_used: { fifty_fifty: false, phone_friend: false },
          answers_history: [],
          last_fff_result: undefined,
        };
      });
      fallbackActiveFFFRound = null;
      return true;
    }

    const updatedAt = new Date().toISOString();
    const results = await Promise.all(INITIAL_CONTESTANTS.map((initial) =>
      (supabase.from('contestants') as any)
        .update({
          status: initial.status,
          score: 0,
          questions_completed: 0,
          lifelines_used: { fifty_fifty: false, phone_friend: false },
          answers_history: [],
          last_fff_result: null,
          updated_at: updatedAt,
        })
        .eq('id', initial.id)
        .eq('room_pin', roomPin)
    ));

    return results.every(({ error }) => !error);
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

  static async confirmHotSeatAnswer(input: {
    roomPin: string;
    questionId: string;
    questionNumber: number;
    selectedOption: OptionKey;
    correctOption: OptionKey;
    scoreAmount: number;
  }): Promise<{ success: boolean; answer_result?: boolean; answer_registered?: boolean; error?: string }> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      const room = fallbackRoomState;
      const contestant = fallbackContestants.find((entry) => entry.id === room.active_contestant_id);
      if (!contestant || contestant.status !== 'ON_HOT_SEAT' || room.current_question_index + 1 !== input.questionNumber ||
          !['QUESTION_ACTIVE', 'ANSWER_SELECTED', 'ANSWER_LOCKED'].includes(room.phase)) {
        return { success: false, error: 'Active Hot Seat question changed.' };
      }
      const previous = contestant.answers_history.find((answer) =>
        answer.question_id === input.questionId && answer.question_number === input.questionNumber
      );
      if (previous) {
        return previous.submitted_option === input.selectedOption
          ? { success: true, answer_result: previous.is_correct, answer_registered: true }
          : { success: false, error: 'A different answer is already recorded for this question.' };
      }
      const isCorrect = input.selectedOption === input.correctOption;
      fallbackRoomState = {
        ...room, selected_option: input.selectedOption, is_locked: true,
        phase: 'ANSWER_LOCKED', is_revealed: true, host_revealed_result: true,
        timer_active: false, timer_end_timestamp: null, last_updated_at: Date.now(),
      };
      const index = fallbackContestants.findIndex((entry) => entry.id === contestant.id);
      fallbackContestants[index] = {
        ...contestant,
        score: isCorrect ? Math.max(contestant.score, input.scoreAmount) : contestant.score,
        questions_completed: contestant.questions_completed + 1,
        answers_history: [...contestant.answers_history, {
          question_id: input.questionId,
          question_number: input.questionNumber,
          submitted_option: input.selectedOption,
          is_correct: isCorrect,
          time_taken_ms: 0,
        }],
      };
      return { success: true, answer_result: isCorrect, answer_registered: true };
    }

    const { data, error } = await (supabase as any).rpc('confirm_hot_seat_answer_atomic', {
      p_room_pin: input.roomPin,
      p_question_id: input.questionId,
      p_question_number: input.questionNumber,
      p_selected_option: input.selectedOption,
      p_correct_option: input.correctOption,
      p_score_amount: input.scoreAmount,
    });
    if (error) return { success: false, error: error.message };
    return data as { success: boolean; answer_result?: boolean; answer_registered?: boolean; error?: string };
  }

  static async getQuestionBank(): Promise<Question[]> {
    const base = new Map(bundledQuestions.map((question) => [question.id, question]));
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      for (const [id, override] of fallbackQuestionOverrides) {
        if (override.is_deleted) base.delete(id);
        else base.set(id, override.question);
      }
    } else {
      const { data, error } = await (supabase as any).from('question_bank_overrides')
        .select('id, question_payload, is_deleted');
      if (error) throw new Error(`Unable to load saved question changes: ${error.message}`);
      for (const row of data || []) {
        if (row.is_deleted) base.delete(row.id);
        else base.set(row.id, row.question_payload as Question);
      }
    }
    return [...base.values()].sort((a, b) => a.guest_set - b.guest_set ||
      a.question_number - b.question_number || a.id.localeCompare(b.id));
  }

  static async saveQuestionOverrides(questions: Question[]): Promise<void> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      for (const question of questions) fallbackQuestionOverrides.set(question.id, { question, is_deleted: false });
      return;
    }
    const rows = questions.map((question) => ({ id: question.id, question_payload: question, is_deleted: false }));
    const { error } = await (supabase as any).from('question_bank_overrides').upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(`Unable to save question changes: ${error.message}`);
  }

  static async softDeleteQuestion(id: string): Promise<boolean> {
    const question = (await this.getQuestionBank()).find((entry) => entry.id === id);
    if (!question) return false;
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      fallbackQuestionOverrides.set(id, { question, is_deleted: true });
      return true;
    }
    const { error } = await (supabase as any).from('question_bank_overrides').upsert(
      { id, question_payload: question, is_deleted: true }, { onConflict: 'id' }
    );
    if (error) throw new Error(`Unable to remove question: ${error.message}`);
    return true;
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
    const deadline = now + 45000;

    const supabase = getSupabaseServerClient();
    let roundId = `fff_round_${now}`;

    if (supabase) {
      const { data, error } = await (supabase as any).rpc('start_fff_atomic', {
        p_room_pin: roomPin,
        p_fff_index: fffIndex,
        p_group_number: groupNumber,
        p_question_text: canonicalFFF.question,
        p_options: canonicalFFF.items,
        p_correct_order: canonicalFFF.correct_order,
      });
      if (error || !data) throw new Error(`Unable to start FFF round: ${error?.message || 'No database row returned.'}`);
      roundId = data.round_id;
      const serverStart = Number(data.server_start_time);
      const serverEnd = Number(data.server_deadline);
      if (!Number.isFinite(serverStart) || !Number.isFinite(serverEnd)) throw new Error('FFF database returned invalid server timestamps.');
      const { correct_order, ...sanitizedFFF } = canonicalFFF;
      return { roundId, serverStartTime: serverStart, serverDeadline: serverEnd, question: sanitizedFFF };
    } else {
      requireLocalFallbackAllowed();
      fallbackContestants = fallbackContestants.map((contestant) =>
        contestant.group === groupNumber && contestant.status === 'ELIGIBLE_FOR_FFF'
          ? { ...contestant, status: 'IN_FFF', last_fff_result: undefined }
          : contestant
      );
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
      fallbackRoomState = {
        ...fallbackRoomState,
        phase: 'FFF_ACTIVE',
        current_group: groupNumber as any,
        current_fff_index: fffIndex,
        timer_seconds: 45,
        timer_active: true,
        timer_end_timestamp: deadline,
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

  static async lockFFFRound(roomPin: string): Promise<void> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      if (!fallbackActiveFFFRound || fallbackActiveFFFRound.status !== 'ACTIVE') throw new Error('There is no active FFF round to lock.');
      fallbackActiveFFFRound.status = 'LOCKED';
      fallbackRoomState = { ...fallbackRoomState, phase: 'FFF_LOCKED', timer_active: false, timer_end_timestamp: null };
      return;
    }
    const { error } = await (supabase as any).rpc('lock_fff_atomic', { p_room_pin: roomPin });
    if (error) throw new Error(`Unable to lock FFF submissions: ${error.message}`);
  }

  static async resolveFFFRound(roomPin: string): Promise<void> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      if (!fallbackActiveFFFRound || fallbackActiveFFFRound.status !== 'LOCKED') throw new Error('There is no locked FFF round to resolve.');
      const winner = [...fallbackActiveFFFRound.submissions.values()]
        .filter((submission) => submission.is_correct)
        .sort((a, b) => a.time_taken_ms - b.time_taken_ms)[0];
      const winnerId = winner?.player_id || null;
      fallbackContestants = fallbackContestants.map((contestant) => contestant.group === fallbackActiveFFFRound!.group_number && contestant.status === 'IN_FFF'
        ? { ...contestant, status: contestant.id === winnerId ? 'FFF_WINNER' : 'ELIGIBLE_FOR_FFF' }
        : contestant);
      fallbackRoomState = { ...fallbackRoomState, phase: 'FFF_LEADERBOARD', active_contestant_id: winnerId, timer_active: false };
      fallbackActiveFFFRound.status = 'RESOLVED';
      return;
    }
    const { error } = await (supabase as any).rpc('resolve_fff_atomic', { p_room_pin: roomPin });
    if (error) throw new Error(`Unable to resolve FFF winner: ${error.message}`);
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
    if (!contestant || contestant.group !== fallbackActiveFFFRound.group_number || contestant.status !== 'IN_FFF') {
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

  static async getFFFRoundSubmissions(
    roomPin: string,
    groupNumber: number,
    fffIndex: number,
  ): Promise<FFFSubmission[]> {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      requireLocalFallbackAllowed();
      if (!fallbackActiveFFFRound || fallbackActiveFFFRound.group_number !== groupNumber ||
          fallbackActiveFFFRound.fff_index !== fffIndex) return [];
      return [...fallbackActiveFFFRound.submissions.values()]
        .sort((a, b) => a.time_taken_ms - b.time_taken_ms);
    }

    const db = supabase as any;
    const { data: round, error: roundError } = await db.from('fff_rounds')
      .select('id')
      .eq('room_pin', roomPin)
      .eq('group_number', groupNumber)
      .eq('fff_index', fffIndex)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (roundError) throw new Error(`Unable to load the active FFF round: ${roundError.message}`);
    if (!round) return [];

    const [{ data: rows, error: submissionsError }, contestants] = await Promise.all([
      db.from('fff_submissions')
        .select('contestant_id, submitted_order, time_taken_ms, is_correct')
        .eq('fff_round_id', round.id)
        .order('time_taken_ms', { ascending: true }),
      this.getContestants(roomPin),
    ]);
    if (submissionsError) throw new Error(`Unable to load FFF submissions: ${submissionsError.message}`);

    const names = new Map(contestants.map((contestant) => [contestant.id, contestant.name]));
    return (rows || []).map((row: any) => ({
      player_id: row.contestant_id,
      player_name: names.get(row.contestant_id) || row.contestant_id,
      submitted_order: row.submitted_order as OptionKey[],
      time_taken_ms: Number(row.time_taken_ms),
      is_correct: Boolean(row.is_correct),
    }));
  }

  /**
   * Get current question (Sanitized for Guests; Full for Host)
   */
  static async getCurrentQuestion(
    setNum: number,
    questionNumber: number,
    isHost: boolean = false,
    questionCycle: number = 0
  ): Promise<any> {
    const questionBank = await this.getQuestionBank();
    const candidates = questionBank.filter(
      (q) => q.guest_set === setNum && q.question_number === questionNumber
    );
    const preferredType = questionNumber === 3 ? 'visual' : questionNumber === 5 ? 'audio' : 'regular';
    const typedCandidates = candidates.filter((question) => (question.type || 'regular') === preferredType);
    const questionCandidates = typedCandidates.length ? typedCandidates : candidates;
    if (!questionCandidates.length) return null;
    const variantIndex = Math.abs(questionCycle + setNum + questionNumber) % questionCandidates.length;
    const found = questionCandidates[variantIndex];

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
      options_hi: found.options_hi,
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
