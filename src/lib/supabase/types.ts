// src/lib/supabase/types.ts
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      game_rooms: {
        Row: {
          id: string;
          room_pin: string;
          phase: string;
          current_group: number;
          active_contestant_id: string | null;
          current_question_index: number;
          current_fff_index: number;
          selected_option: string | null;
          is_locked: boolean;
          is_revealed: boolean;
          host_revealed_result: boolean;
          eliminated_options: Json;
          call_friend: Json;
          timer_seconds: number;
          timer_active: boolean;
          timer_end_timestamp: number | null;
          version: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['game_rooms']['Row']>;
        Update: Partial<Database['public']['Tables']['game_rooms']['Row']>;
      };
      contestants: {
        Row: {
          id: string;
          room_pin: string;
          name: string;
          access_code: string;
          group_number: number;
          assigned_set: number;
          status: string;
          score: number;
          questions_completed: number;
          lifelines_used: Json;
          answers_history: Json;
          session_token: string | null;
          last_fff_result: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['contestants']['Row']>;
        Update: Partial<Database['public']['Tables']['contestants']['Row']>;
      };
      questions: {
        Row: {
          id: string;
          guest_set: number;
          question_number: number;
          difficulty: string;
          category: string;
          question: string;
          options: Json;
          correct_option: string;
          explanation: string | null;
          type: string;
          audio_category: string | null;
          audio_file: string | null;
          audio_description: string | null;
          replay_limit: number | null;
          clue_style: string | null;
          image_file: string | null;
          image_full_file: string | null;
          image_caption: string | null;
          source_info: string | null;
          source_url: string | null;
          verified: boolean;
          created_at: string;
        };
        Insert: Database['public']['Tables']['questions']['Row'];
        Update: Partial<Database['public']['Tables']['questions']['Row']>;
      };
      fff_rounds: {
        Row: {
          id: string;
          room_pin: string;
          fff_index: number;
          group_number: number;
          question_text: string;
          options: Json;
          correct_order: Json;
          server_start_time: string;
          server_deadline: string;
          status: string;
          winner_id: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['fff_rounds']['Row']>;
        Update: Partial<Database['public']['Tables']['fff_rounds']['Row']>;
      };
      fff_submissions: {
        Row: {
          id: string;
          fff_round_id: string;
          contestant_id: string;
          submitted_order: Json;
          server_received_at: string;
          time_taken_ms: number;
          is_correct: boolean;
          is_valid: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['fff_submissions']['Row']>;
        Update: Partial<Database['public']['Tables']['fff_submissions']['Row']>;
      };
    };
  };
}
