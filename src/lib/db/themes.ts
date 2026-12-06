import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Canonical theme keys. Kept deliberately simple (keyword matching across a
 * few languages) rather than a second AI call per entry — "KEEP IT SIMPLE".
 * The UI translates these keys via `patterns.themeLabels.*`; storage stays
 * language-agnostic so Patterns aggregates correctly regardless of which
 * language an entry was written in.
 */
const THEME_KEYWORDS: Record<string, string[]> = {
  work: ["work", "job", "boss", "deadline", "meeting", "werk", "baas", "arbeit", "chef", "travail", "trabajo", "jefe", "lavoro", "capo", "muncă", "șef"],
  money: ["money", "geld", "geld", "bill", "finance", "argent", "dinero", "denaro", "bani", "factur"],
  relationships: ["relationship", "partner", "spouse", "relatie", "beziehung", "relation", "relación", "relazione", "relație"],
  family: ["family", "kids", "children", "familie", "famille", "familia", "famiglia", "familie", "copii"],
  friends: ["friend", "vriend", "freund", "ami", "amigo", "amico", "prieten"],
  health: ["health", "sick", "tired", "gezondheid", "moe", "gesundheit", "santé", "salud", "salute", "sănătate", "obosit"],
  uncertainty: ["uncertain", "unsure", "onzeker", "unsicher", "incertain", "incierto", "incerto", "incert"],
  time: ["busy", "time", "rush", "druk", "tijd", "zeit", "temps", "tiempo", "tempo", "timp"],
  comparison: ["compare", "comparing", "vergelijk", "vergleich", "comparer", "comparar", "confront"],
  movement: ["walk", "run", "gym", "exercise", "wandel", "hardlopen", "laufen", "marche", "caminar", "camminata", "plimbare"],
  nature: ["nature", "outside", "outdoors", "natuur", "natur", "nature", "naturaleza", "natura"],
  food: ["dinner", "meal", "cook", "eten", "essen", "dîner", "cena", "cena", "cină"],
  travel: ["trip", "travel", "flight", "reis", "reise", "voyage", "viaje", "viaggio", "călătorie"],
};

export function extractThemes(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const [theme, keywords] of Object.entries(THEME_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) found.add(theme);
  }
  return Array.from(found);
}

/** Extracts themes from the day's joy/disturbance text and upserts theme rows for a reflection. */
export async function recordThemesForReflection(
  supabase: SupabaseClient<Database>,
  userId: string,
  reflectionId: string,
  joyText: string | null,
  disturbanceText: string | null
): Promise<void> {
  const rows: Database["public"]["Tables"]["themes"]["Insert"][] = [];

  if (joyText) {
    for (const theme of extractThemes(joyText)) {
      rows.push({ user_id: userId, reflection_id: reflectionId, theme, category: "joy" });
    }
  }
  if (disturbanceText) {
    for (const theme of extractThemes(disturbanceText)) {
      rows.push({ user_id: userId, reflection_id: reflectionId, theme, category: "disturbance" });
    }
  }

  if (rows.length === 0) return;

  await supabase.from("themes").delete().eq("reflection_id", reflectionId);
  await supabase.from("themes").insert(rows);
}
