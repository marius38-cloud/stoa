import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Lets a signed-in user download everything Stoa stores about them, as plain JSON. */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const [preferences, reflections, themes, weeklyReviews, monthlyReviews] = await Promise.all([
    supabase.from("user_preferences").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("daily_reflections").select("*").eq("user_id", user.id),
    supabase.from("themes").select("*").eq("user_id", user.id),
    supabase.from("weekly_reviews").select("*").eq("user_id", user.id),
    supabase.from("monthly_reviews").select("*").eq("user_id", user.id),
  ]);

  const payload = {
    exported_at: new Date().toISOString(),
    account: { id: user.id, email: user.email },
    preferences: preferences.data ?? null,
    daily_reflections: reflections.data ?? [],
    themes: themes.data ?? [],
    weekly_reviews: weeklyReviews.data ?? [],
    monthly_reviews: monthlyReviews.data ?? [],
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="stoa-data-export.json"',
    },
  });
}
