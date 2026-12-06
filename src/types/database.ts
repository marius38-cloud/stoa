// IMPORTANT: every row/table type below is a `type` alias, never an `interface`.
// Supabase-js's generic Database/Schema resolution relies on conditional
// `extends Record<string, unknown>` checks, and an `interface` silently fails
// that check (even though it's normally assignable) — the whole client's
// typing collapses to `never`. Keep everything here as object-literal
// `type` aliases. See README "Known gotchas".

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type UserRow = {
  id: string;
  email: string | null;
  created_at: string;
};

export type UserPreferencesRow = {
  user_id: string;
  preferred_language: string;
  theme: "light" | "dark" | "system";
  goals: string[];
  peace_triggers: string[];
  onboarding_completed: boolean;
  morning_reminder_enabled: boolean;
  evening_reminder_enabled: boolean;
  created_at: string;
  updated_at: string;
};

export type JournalEntryRow = {
  id: string;
  user_id: string;
  entry_date: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export type DailyReflectionRow = {
  id: string;
  user_id: string;
  journal_entry_id: string | null;
  reflection_date: string;
  user_text: string;
  control_reflection: string;
  peace_reflection: string;
  today_action: string;
  evening_joy: string | null;
  evening_disturbance: string | null;
  evening_choice: "growth" | "fear" | null;
  evening_lesson: string | null;
  peace_rating: number | null;
  peace_score: number | null;
  created_at: string;
  updated_at: string;
};

export type ThemeRow = {
  id: string;
  user_id: string;
  reflection_id: string;
  theme: string;
  category: "joy" | "disturbance" | "neutral";
  created_at: string;
};

export type WeeklyReviewRow = {
  id: string;
  user_id: string;
  week_start: string;
  summary: string;
  experiment: string;
  created_at: string;
};

export type MonthlyReviewRow = {
  id: string;
  user_id: string;
  month_start: string;
  summary: string;
  answers: Json;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      users: Table<UserRow, Partial<UserRow> & { id: string }, Partial<UserRow>>;
      user_preferences: Table<
        UserPreferencesRow,
        Partial<UserPreferencesRow> & { user_id: string },
        Partial<UserPreferencesRow>
      >;
      journal_entries: Table<
        JournalEntryRow,
        Partial<JournalEntryRow> & { user_id: string; entry_date: string; content: string },
        Partial<JournalEntryRow>
      >;
      daily_reflections: Table<
        DailyReflectionRow,
        Partial<DailyReflectionRow> & { user_id: string; reflection_date: string },
        Partial<DailyReflectionRow>
      >;
      themes: Table<
        ThemeRow,
        Partial<ThemeRow> & { user_id: string; reflection_id: string; theme: string; category: string },
        Partial<ThemeRow>
      >;
      weekly_reviews: Table<
        WeeklyReviewRow,
        Partial<WeeklyReviewRow> & { user_id: string; week_start: string; summary: string; experiment: string },
        Partial<WeeklyReviewRow>
      >;
      monthly_reviews: Table<
        MonthlyReviewRow,
        Partial<MonthlyReviewRow> & { user_id: string; month_start: string; summary: string; answers: Json },
        Partial<MonthlyReviewRow>
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
