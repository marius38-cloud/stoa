import { createClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { toDateKey } from "@/lib/utils";
import { TodayClient } from "./TodayClient";
import type { ReflectionOutput } from "@/lib/ai";

function greetingKey(): "today.greetingMorning" | "today.greetingAfternoon" | "today.greetingEvening" {
  const hour = new Date().getHours();
  if (hour < 12) return "today.greetingMorning";
  if (hour < 18) return "today.greetingAfternoon";
  return "today.greetingEvening";
}

export default async function TodayPage() {
  const { t } = await getServerTranslator();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let existing: ReflectionOutput | null = null;
  if (user) {
    const { data } = await supabase
      .from("daily_reflections")
      .select("control_reflection, peace_reflection, today_action")
      .eq("user_id", user.id)
      .eq("reflection_date", toDateKey())
      .maybeSingle();

    if (data) {
      existing = {
        controlReflection: data.control_reflection,
        peaceReflection: data.peace_reflection,
        todayAction: data.today_action,
      };
    }
  }

  return (
    <TodayClient
      greeting={t(greetingKey())}
      masterPrinciple={t("today.masterPrinciple")}
      initialReflection={existing}
    />
  );
}
