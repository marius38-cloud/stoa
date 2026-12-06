import { cookies, headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createTranslator } from "./translate";
import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from "./config";

/**
 * Resolves the locale for a server component/route, in priority order:
 * explicit cookie -> signed-in user's saved preference -> Accept-Language -> English.
 */
export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookieLocale)) return cookieLocale;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("user_preferences")
        .select("preferred_language")
        .eq("user_id", user.id)
        .maybeSingle();
      if (isLocale(data?.preferred_language)) return data.preferred_language;
    }
  } catch {
    // Not signed in / no preferences row yet — fall through.
  }

  const headerStore = await headers();
  const acceptLanguage = headerStore.get("accept-language");
  const firstTag = acceptLanguage?.split(",")[0]?.split("-")[0];
  if (isLocale(firstTag)) return firstTag;

  return defaultLocale;
}

export async function getServerTranslator() {
  const locale = await getServerLocale();
  return { locale, t: createTranslator(locale) };
}
