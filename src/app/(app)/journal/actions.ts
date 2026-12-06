"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateEntryText(id: string, text: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const { error } = await supabase
    .from("daily_reflections")
    .update({ user_text: text.trim() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "save" };
  revalidatePath("/journal");
  return {};
}

export async function deleteEntry(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const { error } = await supabase.from("daily_reflections").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: "delete" };
  revalidatePath("/journal");
  return {};
}
