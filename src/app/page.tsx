import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * The proxy already sends signed-out visitors to /login, so anyone who
 * reaches this page is authenticated — just route them to the right place.
 */
export default async function RootPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: prefs } = await supabase
    .from("user_preferences")
    .select("onboarding_completed")
    .eq("user_id", user.id)
    .maybeSingle();

  redirect(prefs?.onboarding_completed ? "/today" : "/onboarding");
}
