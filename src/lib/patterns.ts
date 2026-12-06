import type { DailyReflectionRow, ThemeRow } from "@/types/database";

export type PatternStats = {
  averagePeaceScore: number | null;
  peaceScoreTrend: Array<{ date: string; score: number }>;
  percentOutsideControl: number | null;
  percentChoseGrowth: number | null;
  joySources: Array<{ theme: string; count: number }>;
  disturbances: Array<{ theme: string; count: number }>;
};

const TOP_N = 6;

function topThemes(themes: ThemeRow[], category: ThemeRow["category"]): Array<{ theme: string; count: number }> {
  const counts = new Map<string, number>();
  for (const row of themes) {
    if (row.category !== category) continue;
    counts.set(row.theme, (counts.get(row.theme) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_N);
}

export function computePatternStats(
  reflections: DailyReflectionRow[],
  themes: ThemeRow[]
): PatternStats {
  const withScore = reflections.filter((r) => r.peace_score !== null);
  const averagePeaceScore =
    withScore.length > 0
      ? Math.round(withScore.reduce((sum, r) => sum + (r.peace_score ?? 0), 0) / withScore.length)
      : null;

  const peaceScoreTrend = [...reflections]
    .filter((r) => r.peace_score !== null)
    .sort((a, b) => a.reflection_date.localeCompare(b.reflection_date))
    .map((r) => ({ date: r.reflection_date, score: r.peace_score ?? 0 }));

  // Heuristic: a disturbance theme not present as a joy theme on the same day
  // counts toward "outside your control" when the user's note implies an
  // external cause. We keep this simple and transparent rather than
  // over-engineering a classifier: any evening disturbance answer counts.
  const withDisturbance = reflections.filter((r) => r.evening_disturbance && r.evening_disturbance.trim().length > 0);
  const percentOutsideControl =
    reflections.length > 0 ? Math.round((withDisturbance.length / reflections.length) * 100) : null;

  const withChoice = reflections.filter((r) => r.evening_choice !== null);
  const percentChoseGrowth =
    withChoice.length > 0
      ? Math.round((withChoice.filter((r) => r.evening_choice === "growth").length / withChoice.length) * 100)
      : null;

  return {
    averagePeaceScore,
    peaceScoreTrend,
    percentOutsideControl,
    percentChoseGrowth,
    joySources: topThemes(themes, "joy"),
    disturbances: topThemes(themes, "disturbance"),
  };
}
