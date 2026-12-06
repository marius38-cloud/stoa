"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { calculatePeaceScore } from "@/lib/peace-score";
import { recordThemesForReflection } from "@/lib/db/themes";
import { toDateKey } from "@/lib/utils";

export async function submitEveningCheckIn(input: {
  joy: string;
  disturbance: string;
  choice: "growth" | "fear" | null;
  lesson: string;
  peaceRating: number;
}): Promise<{ error: string } | { error?: undefined }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const today = toDateKey();
  const peaceScore = calculatePeaceScore({
    peaceRating: input.peaceRating,
    choice: input.choice,
    joyText: input.joy,
    disturbanceText: input.disturbance,
  });

  const payload = {
    evening_joy: input.joy || null,
    evening_disturbance: input.disturbance || null,
    evening_choice: input.choice,
    evening_lesson: input.lesson || null,
    peace_rating: input.peaceRating,
    peace_score: peaceScore,
  };

  const { data: existing } = await supabase
    .from("daily_reflections")
    .select("id")
    .eq("user_id", user.id)
    .eq("reflection_date", today)
    .maybeSingle();

  let reflectionId: string;

  if (existing) {
    const { error } = await supabase.from("daily_reflections").update(payload).eq("id", existing.id);
    if (error) return { error: "save" };
    reflectionId = existing.id;
  } else {
    const { data: inserted, error } = await supabase
      .from("daily_reflections")
      .insert({ user_id: user.id, reflection_date: today, user_text: "", ...payload })
      .select("id")
      .single();
    if (error || !inserted) return { error: "save" };
    reflectionId = inserted.id;
  }

  await recordThemesForReflection(supabase, user.id, reflectionId, input.joy || null, input.disturbance || null);

  revalidatePath("/today");
  revalidatePath("/patterns");
  revalidatePath("/journal");
  redirect("/today");
}
