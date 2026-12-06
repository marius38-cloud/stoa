import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { toDateKey } from "@/lib/utils";
import { EveningClient } from "./EveningClient";

export default async function EveningPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data } = await supabase
      .from("daily_reflections")
      .select("peace_rating")
      .eq("user_id", user.id)
      .eq("reflection_date", toDateKey())
      .maybeSingle();

    if (data?.peace_rating !== null && data?.peace_rating !== undefined) {
      redirect("/today");
    }
  }

  return <EveningClient />;
}
