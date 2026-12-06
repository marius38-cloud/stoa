"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isLocale } from "@/lib/i18n/config";

export async function completeOnboarding(input: {
  goals: string[];
  triggers: string[];
  language: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const language = isLocale(input.language) ? input.language : "en";

  await supabase
    .from("user_preferences")
    .update({
      goals: input.goals,
      peace_triggers: input.triggers,
      preferred_language: language,
      onboarding_completed: true,
    })
    .eq("user_id", user.id);

  redirect("/today");
}
