"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAIProvider, type ReflectionOutput } from "@/lib/ai";
import { getServerLocale } from "@/lib/i18n/server";
import { toDateKey } from "@/lib/utils";

export async function submitReflection(userText: string): Promise<ReflectionOutput | { error: string }> {
  const trimmed = userText.trim();
  if (!trimmed) return { error: "empty" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const locale = await getServerLocale();
  const today = toDateKey();

  let reflection: ReflectionOutput;
  try {
    reflection = await getAIProvider().reflect({ userText: trimmed, locale });
  } catch (err) {
    console.error("[submitReflection] AI provider threw:", err);
    return { error: "ai" };
  }

  const { error } = await supabase
    .from("daily_reflections")
    .upsert(
      {
        user_id: user.id,
        reflection_date: today,
        user_text: trimmed,
        control_reflection: reflection.controlReflection,
        peace_reflection: reflection.peaceReflection,
        today_action: reflection.todayAction,
      },
      { onConflict: "user_id,reflection_date" }
    );

  if (error) {
    console.error("[submitReflection] Supabase upsert failed:", {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    return { error: "save" };
  }

  revalidatePath("/today");
  return reflection;
}
