import { createClient } from "@/lib/supabase/server";
import { getServerLocale } from "@/lib/i18n/server";
import { JournalClient } from "./JournalClient";

export default async function JournalPage() {
  const locale = await getServerLocale();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let entries: Array<{
    id: string;
    date: string;
    userText: string;
    controlReflection: string;
    peaceReflection: string;
  }> = [];

  if (user) {
    const { data } = await supabase
      .from("daily_reflections")
      .select("id, reflection_date, user_text, control_reflection, peace_reflection")
      .eq("user_id", user.id)
      .neq("user_text", "")
      .order("reflection_date", { ascending: false });

    entries = (data ?? []).map((row) => ({
      id: row.id,
      date: row.reflection_date,
      userText: row.user_text,
      controlReflection: row.control_reflection,
      peaceReflection: row.peace_reflection,
    }));
  }

  return <JournalClient entries={entries} locale={locale} />;
}
