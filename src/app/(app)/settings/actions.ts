"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isLocale, LOCALE_COOKIE } from "@/lib/i18n/config";
import type { UserPreferencesRow } from "@/types/database";

export async function updatePreferences(input: {
  language?: string;
  theme?: "light" | "dark" | "system";
  morningReminderEnabled?: boolean;
  eveningReminderEnabled?: boolean;
}): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const patch: Partial<UserPreferencesRow> = {};
  if (input.language && isLocale(input.language)) {
    patch.preferred_language = input.language;
    const cookieStore = await cookies();
    cookieStore.set(LOCALE_COOKIE, input.language, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  if (input.theme) {
    patch.theme = input.theme;
    const cookieStore = await cookies();
    if (input.theme === "system") cookieStore.delete("philosophy_coach_theme");
    else cookieStore.set("philosophy_coach_theme", input.theme, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  if (input.morningReminderEnabled !== undefined) patch.morning_reminder_enabled = input.morningReminderEnabled;
  if (input.eveningReminderEnabled !== undefined) patch.evening_reminder_enabled = input.eveningReminderEnabled;

  if (Object.keys(patch).length === 0) return {};

  const { error } = await supabase.from("user_preferences").update(patch).eq("user_id", user.id);
  if (error) return { error: "save" };
  return {};
}

export async function deleteAccount(): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return { error: "delete" };

  await supabase.auth.signOut();
  redirect("/login");
}
