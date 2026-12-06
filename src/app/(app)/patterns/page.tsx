import { createClient } from "@/lib/supabase/server";
import { getServerLocale } from "@/lib/i18n/server";
import { computePatternStats } from "@/lib/patterns";
import { PatternsClient } from "./PatternsClient";

export default async function PatternsPage() {
  const locale = await getServerLocale();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <PatternsClient stats={null} locale={locale} latestWeekly={null} latestMonthly={null} />;
  }

  const [{ data: reflections }, { data: themes }, { data: weekly }, { data: monthly }] = await Promise.all([
    supabase.from("daily_reflections").select("*").eq("user_id", user.id),
    supabase.from("themes").select("*").eq("user_id", user.id),
    supabase
      .from("weekly_reviews")
      .select("summary, experiment")
      .eq("user_id", user.id)
      .order("week_start", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("monthly_reviews")
      .select("summary, answers")
      .eq("user_id", user.id)
      .order("month_start", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const stats = computePatternStats(reflections ?? [], themes ?? []);

  return (
    <PatternsClient
      stats={stats}
      locale={locale}
      latestWeekly={weekly ?? null}
      latestMonthly={monthly ? { summary: monthly.summary, answers: monthly.answers as Record<string, string> } : null}
    />
  );
}
