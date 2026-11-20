// src/types/game.ts

export type DifficultyLevel =
  | 'very_easy'
  | 'easy'
  | 'moderate'
  | 'medium'
  | 'difficult'
  | 'very_difficult'
  | 'expert';

export type OptionKey = 'A' | 'B' | 'C' | 'D';
export type QuestionLanguage = 'en' | 'hi';

export interface Question {
  id: string;
  guest_set: number;
  question_number: number;
  difficulty: DifficultyLevel;
  category: string;
  question: string;
  question_hi?: string;
  options_hi?: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correct_option: OptionKey;
  explanation: string;
  source_url: string;
  verified: boolean;
  type?: QuestionType;
  audio_category?: 'indian_song' | 'funny_audio' | 'indian_song_instrumental';
  audio_file?: string;
  audio_description?: string;
  replay_limit?: number;
  visual_category?: string;
  image_file?: string;
  image_hint_file?: string;
  image_full_file?: string;
  image_alt?: string;
  image_caption?: string;
  clue_style?: string;
  source_info?: string;
}

// ── Question-type discriminated union ─────────────────────────────────────────

export type QuestionType = 'regular' | 'audio' | 'visual';

export interface RegularQuestion extends Question {
  type: 'regular';
}

export interface AudioQuestion extends Question {
  type: 'audio';
  audio_category?: 'indian_song' | 'funny_audio' | 'indian_song_instrumental';
  audio_file: string;        // URL-encoded path to a song clip under /assets/questions/audio/song/
  audio_description?: string; // what the audio represents (private, host-only)
  replay_limit?: number;      // default 2
  clue_style?: string;
  source_info?: string;      // license & attribution
}

export interface VisualQuestion extends Question {
  type: 'visual';
  visual_category?: string;
  image_file: string;        // path like /assets/questions/images/half-face/pers_half_01.jpg
  image_hint_file?: string;   // 75% unmasked hint
  image_full_file?: string;   // 100% full unmasked portrait (host preview / answer reveal)
  image_alt?: string;         // accessible alt text (must NOT reveal the answer)
  image_caption?: string;     // optional caption shown below the image (must NOT reveal answer)
  source_info?: string;      // license & attribution
}

export type AnyQuestion = RegularQuestion | AudioQuestion | VisualQuestion;

export interface FFFQuestion {
  id: string;
  question: string;
  question_hi?: string;
  items: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  items_hi?: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correct_order: OptionKey[];
  explanation: string;
  source_url: string;
  verified: boolean;
}

export type ContestantStatus =
  | 'WAITING_GROUP'
  | 'ELIGIBLE_FOR_FFF'
  | 'IN_FFF'
  | 'FFF_WINNER'
  | 'INVITED_TO_HOT_SEAT'
  | 'ON_HOT_SEAT'
  | 'COMPLETED'
  | 'ELIMINATED';

export interface FFFSubmission {
  player_id: string;
  player_name: string;
  submitted_order: OptionKey[];
  time_taken_ms: number;
  is_correct: boolean;
}

export interface Contestant {
  id: string;
  name: string;
  access_code: string;
  group: 1 | 2 | 3 | 4;
  assigned_set: number;
  status: ContestantStatus;
  score: number;
  questions_completed: number;
  lifelines_used: {
    fifty_fifty: boolean;
    phone_friend: boolean;
  };
  answers_history: {
    question_id: string;
    question_number: number;
    submitted_option: OptionKey;
    is_correct: boolean;
    time_taken_ms: number;
  }[];
  last_fff_result?: FFFSubmission;
}

export type GamePhase =
  | 'LOBBY'
  | 'SELECTING_CONTESTANT'
  | 'FFF_ANNOUNCEMENT'
  | 'FFF_ACTIVE'
  | 'FFF_LOCKED'
  | 'FFF_LEADERBOARD'
  | 'CONTESTANT_INTRO'
  | 'QUESTION_READY'
  | 'QUESTION_ANNOUNCEMENT'
  | 'QUESTION_ACTIVE'
  | 'ANSWER_SELECTED'
  | 'ANSWER_LOCKED'
  | 'ANSWER_REVEAL'
  | 'ROUND_COMPLETE'
  | 'FINAL_RESULTS'
  | 'WINNER_CEREMONY';

export interface PrizeTier {
  level: number;
  amount: number;
  formatted: string;
  is_safe_haven: boolean;
}

export interface CallFriendState {
  active: boolean;
  phase: 'DIALING' | 'RINGING' | 'CONNECTED' | 'ENDED';
  friend_name: string;
  friend_avatar: string;
  friend_occupation: string;
  suggested_option: OptionKey;
  confidence_percent: number;
  advice_text: string;
  timer_seconds: number;
}

export interface GameState {
  room_id: string;
  room_pin: string;
  phase: GamePhase;
  current_group: 1 | 2 | 3 | 4;
  active_contestant_id: string | null;
  current_question_index: number; // 0 to 4 (Question 1 to 5)
  current_fff_index: number; // Index into FFF question pool
  selected_option: OptionKey | null;
  is_locked: boolean;
  is_revealed: boolean;
  eliminated_options: OptionKey[]; // 50:50 eliminated choices
  call_friend: CallFriendState;
  timer_seconds: number;
  timer_active: boolean;
  timer_end_timestamp?: number | null;
  host_revealed_result: boolean;
  last_updated_at: number;
}
