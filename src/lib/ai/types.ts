export type ReflectionInput = {
  userText: string;
  locale: string;
  recentThemes?: string[];
};

export type ReflectionOutput = {
  controlReflection: string;
  peaceReflection: string;
  todayAction: string;
};

export type ReviewInput = {
  locale: string;
  /** Short, already-anonymized-enough summaries — never raw journal text beyond what's needed. */
  entries: Array<{ date: string; userText: string; peaceRating: number | null }>;
};

export type WeeklyReviewOutput = {
  summary: string;
  experiment: string;
};

export type MonthlyReviewOutput = {
  summary: string;
  answers: Record<string, string>;
};

export interface AIProvider {
  reflect(input: ReflectionInput): Promise<ReflectionOutput>;
  weeklyReview(input: ReviewInput): Promise<WeeklyReviewOutput>;
  monthlyReview(input: ReviewInput): Promise<MonthlyReviewOutput>;
}
