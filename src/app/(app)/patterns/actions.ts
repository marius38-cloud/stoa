"use server";

import { subDays } from "date-fns";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAIProvider, type WeeklyReviewOutput, type MonthlyReviewOutput } from "@/lib/ai";
import { getServerLocale } from "@/lib/i18n/server";
import { toDateKey } from "@/lib/utils";

async function loadEntries(userId: string, days: number, supabase: Awaited<ReturnType<typeof createClient>>) {
  const since = toDateKey(subDays(new Date(), days - 1));
  const { data } = await supabase
    .from("daily_reflections")
    .select("reflection_date, user_text, peace_rating")
    .eq("user_id", userId)
    .gte("reflection_date", since)
    .order("reflection_date", { ascending: true });

  return {
    since,
    entries: (data ?? [])
      .filter((r) => r.user_text.trim().length > 0)
      .map((r) => ({ date: r.reflection_date, userText: r.user_text, peaceRating: r.peace_rating })),
  };
}

export async function generateWeeklyReview(): Promise<WeeklyReviewOutput | { error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const locale = await getServerLocale();
  const { since, entries } = await loadEntries(user.id, 7, supabase);
  if (entries.length === 0) return { error: "noData" };

  let output: WeeklyReviewOutput;
  try {
    output = await getAIProvider().weeklyReview({ locale, entries });
  } catch {
    return { error: "ai" };
  }

  await supabase
    .from("weekly_reviews")
    .upsert(
      { user_id: user.id, week_start: since, summary: output.summary, experiment: output.experiment },
      { onConflict: "user_id,week_start" }
    );

  revalidatePath("/patterns");
  return output;
}

export async function generateMonthlyReview(): Promise<MonthlyReviewOutput | { error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const locale = await getServerLocale();
  const { since, entries } = await loadEntries(user.id, 30, supabase);
  if (entries.length === 0) return { error: "noData" };

  let output: MonthlyReviewOutput;
  try {
    output = await getAIProvider().monthlyReview({ locale, entries });
  } catch {
    return { error: "ai" };
  }

  await supabase
    .from("monthly_reviews")
    .upsert(
      { user_id: user.id, month_start: since, summary: output.summary, answers: output.answers },
      { onConflict: "user_id,month_start" }
    );

  revalidatePath("/patterns");
  return output;
}
