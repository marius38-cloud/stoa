import { createClient } from "@/lib/supabase/server";
import { getServerLocale } from "@/lib/i18n/server";
import { SettingsClient } from "./SettingsClient";

export default async function SettingsPage() {
  const locale = await getServerLocale();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let theme: "light" | "dark" | "system" = "system";
  let morningReminderEnabled = true;
  let eveningReminderEnabled = true;

  if (user) {
    const { data } = await supabase
      .from("user_preferences")
      .select("theme, morning_reminder_enabled, evening_reminder_enabled")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data) {
      theme = data.theme;
      morningReminderEnabled = data.morning_reminder_enabled;
      eveningReminderEnabled = data.evening_reminder_enabled;
    }
  }

  return (
    <SettingsClient
      email={user?.email ?? ""}
      locale={locale}
      initialTheme={theme}
      initialMorningReminder={morningReminderEnabled}
      initialEveningReminder={eveningReminderEnabled}
    />
  );
}
