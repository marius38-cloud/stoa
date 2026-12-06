/**
 * Seeds a demo account with ~14 days of realistic history so the Today,
 * Journal, Patterns and Wisdom screens all have something to show right
 * away. Safe to re-run: it reuses the demo user if it already exists and
 * upserts its daily_reflections by (user_id, reflection_date).
 *
 * Usage: npm run seed:demo
 * Requires .env.local to hold a real NEXT_PUBLIC_SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY for a project the 0001_init.sql migration has
 * already been run against.
 */
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { subDays } from "date-fns";
import type { Database } from "../../src/types/database";
import { calculatePeaceScore } from "../../src/lib/peace-score";
import { extractThemes } from "../../src/lib/db/themes";

const DEMO_EMAIL = "demo@stoa.app";
const DEMO_PASSWORD = "StoaDemo!2026";

type DayPlan = {
  daysAgo: number;
  userText: string;
  controlReflection: string;
  peaceReflection: string;
  todayAction: string;
  joy: string;
  disturbance: string;
  choice: "growth" | "fear";
  lesson: string;
  peaceRating: number;
};

const PLAN: DayPlan[] = [
  { daysAgo: 13, userText: "Big deadline at work today and I'm worried I won't finish in time.", controlReflection: "The deadline itself isn't yours to control — only the next hour of focused work is.", peaceReflection: "A good coffee and five quiet minutes before the day starts are still available to you.", todayAction: "Block 90 minutes with your phone in another room and start the hardest part first.", joy: "Finished a tricky part of the project and felt genuinely proud.", disturbance: "Kept checking Slack and losing focus.", choice: "growth", lesson: "Notifications off made a bigger difference than I expected.", peaceRating: 6 },
  { daysAgo: 12, userText: "Argued with my partner about money again.", controlReflection: "You can't control their reaction, only how calmly and honestly you show up to the conversation.", peaceReflection: "The relationship itself, underneath the argument, is still something good.", todayAction: "Send one text acknowledging their side before the day ends.", joy: "We talked it through calmly in the evening.", disturbance: "The same argument about money came up again.", choice: "growth", lesson: "Naming the pattern out loud helped more than arguing the details.", peaceRating: 5 },
  { daysAgo: 11, userText: "Nothing special today, just a normal Tuesday.", controlReflection: "An ordinary day is still fully yours to shape — nothing to fix here.", peaceReflection: "Ordinary days without disturbance are exactly what peace looks like.", todayAction: "Notice one small pleasure today and actually pause on it.", joy: "A quiet walk after dinner.", disturbance: "", choice: "growth", lesson: "Calm days don't need to be interesting to be good.", peaceRating: 8 },
  { daysAgo: 10, userText: "Worried about money this month, bills piling up.", controlReflection: "The bills are fixed; your spending choices for the rest of the month are not.", peaceReflection: "Worry about the future doesn't change the present — tonight's dinner is still simple and fine.", todayAction: "Write down the three bills due this week so they stop looping in your head.", joy: "Cooking a simple meal at home instead of ordering out.", disturbance: "Worried about bills most of the afternoon.", choice: "fear", lesson: "Writing worries down shrinks them more than I expect.", peaceRating: 4 },
  { daysAgo: 9, userText: "Friend cancelled plans last minute, felt a bit let down.", controlReflection: "Their schedule isn't yours to control — your evening still is.", peaceReflection: "An unplanned free evening is its own small gift, not just a loss.", todayAction: "Message them back lightly instead of staying quiet about it.", joy: "Used the free evening to read.", disturbance: "Felt a little rejected at first.", choice: "growth", lesson: "The feeling passed much faster once I had something else to do.", peaceRating: 7 },
  { daysAgo: 8, userText: "Big presentation at work, nervous about it.", controlReflection: "How prepared you are is yours; how the room reacts isn't.", peaceReflection: "Whatever happens, there's dinner with people you like waiting at the end of the day.", todayAction: "Run through the opening two minutes out loud once before lunch.", joy: "The presentation actually went well.", disturbance: "Barely slept the night before from nerves.", choice: "growth", lesson: "The nerves were worse than the actual moment, as usual.", peaceRating: 7 },
  { daysAgo: 7, userText: "Comparing myself to a friend's new promotion, feeling behind.", controlReflection: "Their career path was never in your control — your own next step still is.", peaceReflection: "Contentment doesn't come from matching someone else's timeline.", todayAction: "Write down one thing about your own work you're actually proud of.", joy: "Realized I like my job more than I give it credit for.", disturbance: "Spent too long scrolling and comparing.", choice: "fear", lesson: "Comparison is the fastest way to lose a good day.", peaceRating: 5 },
  { daysAgo: 6, userText: "Sick with a cold, had to cancel my plans.", controlReflection: "Getting sick wasn't your choice; resting instead of pushing through is.", peaceReflection: "A slow day with tea and a blanket has its own quiet pleasure.", todayAction: "Actually rest today instead of trying to catch up on everything.", joy: "Let myself rest without guilt.", disturbance: "Frustrated about missing plans.", choice: "growth", lesson: "Resting on purpose felt different from resting out of guilt.", peaceRating: 6 },
  { daysAgo: 5, userText: "Family dinner, mostly good but a little tense with my brother.", controlReflection: "You can't control his mood at the table — only how you respond to it.", peaceReflection: "Most of the evening was genuinely warm; the tense ten minutes don't have to define it.", todayAction: "Call him tomorrow about something unrelated and easy.", joy: "Good food and most of the conversation.", disturbance: "A short tense moment with my brother.", choice: "growth", lesson: "One rough patch doesn't ruin a whole evening unless I let it.", peaceRating: 7 },
  { daysAgo: 4, userText: "Uncertain about a decision at work, don't know which way to go.", controlReflection: "You can't control the outcome either way, only how carefully you decide.", peaceReflection: "Not having the answer yet is uncomfortable, but it isn't actually dangerous.", todayAction: "List the two options with one pro and one con each, nothing more.", joy: "Felt lighter after just writing the options down.", disturbance: "Kept going back and forth all morning.", choice: "fear", lesson: "Uncertainty feels bigger in my head than on paper.", peaceRating: 5 },
  { daysAgo: 3, userText: "Good productive day, got through my whole list.", controlReflection: "Today's effort was yours — enjoy it without immediately reaching for tomorrow's list.", peaceReflection: "Satisfaction after real work is one of the simplest, most honest pleasures there is.", todayAction: "Let the evening be fully unplanned, no extra tasks.", joy: "Cleared my whole list and felt genuinely satisfied.", disturbance: "", choice: "growth", lesson: "Finishing felt better than I expected — worth noticing, not rushing past.", peaceRating: 9 },
  { daysAgo: 2, userText: "Traffic made me late and I was annoyed the whole morning.", controlReflection: "The traffic wasn't yours to control — staying annoyed about it for hours was.", peaceReflection: "The morning coffee once I arrived was still there, annoyance or not.", todayAction: "Leave ten minutes earlier tomorrow and let today's lateness go.", joy: "A good coffee once I finally sat down at my desk.", disturbance: "Stayed irritated about traffic for way longer than the delay itself.", choice: "fear", lesson: "The annoyance lasted far longer than the actual inconvenience.", peaceRating: 5 },
  { daysAgo: 1, userText: "Quiet weekend, spent time outside, felt genuinely at ease.", controlReflection: "Nothing to manage today — just time that's already yours.", peaceReflection: "This is what real peace looks like: no performance, just an easy afternoon outside.", todayAction: "Notice this feeling so you remember what 'enough' actually feels like.", joy: "A long walk outside with nowhere to be.", disturbance: "", choice: "growth", lesson: "The best days are often the least eventful ones.", peaceRating: 9 },
  { daysAgo: 0, userText: "Starting the week feeling fairly settled and ready.", controlReflection: "How you begin the week is yours to set; what it brings isn't.", peaceReflection: "A calm start is itself worth appreciating, not just using as fuel for more tasks.", todayAction: "Write down your one real priority for the week, nothing else.", joy: "Felt ready and calm this morning.", disturbance: "", choice: "growth", lesson: "Starting calm changes the whole shape of the day.", peaceRating: 8 },
];

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  }

  const admin = createClient<Database>(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

  console.log(`Looking for existing demo user (${DEMO_EMAIL})...`);
  let userId: string | undefined;

  // supabase-js has no "get user by email" — page through admin.listUsers().
  for (let page = 1; !userId; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const found = data.users.find((u) => u.email === DEMO_EMAIL);
    if (found) userId = found.id;
    if (data.users.length < 200) break;
  }

  if (!userId) {
    console.log("No existing demo user — creating one...");
    const { data, error } = await admin.auth.admin.createUser({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      email_confirm: true,
    });
    if (error) throw error;
    userId = data.user.id;
    // Give the on_auth_user_created trigger a moment to insert users/user_preferences rows.
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  console.log(`Demo user id: ${userId}`);

  const { error: prefsError } = await admin
    .from("user_preferences")
    .update({
      preferred_language: "en",
      goals: ["peace", "clarity", "resilience"],
      peace_triggers: ["work", "money", "comparison"],
      onboarding_completed: true,
    })
    .eq("user_id", userId);
  if (prefsError) throw prefsError;

  for (const day of PLAN) {
    const date = subDays(new Date(), day.daysAgo).toISOString().slice(0, 10);
    const peaceScore = calculatePeaceScore({
      peaceRating: day.peaceRating,
      choice: day.choice,
      joyText: day.joy,
      disturbanceText: day.disturbance,
    });

    const { data: reflection, error } = await admin
      .from("daily_reflections")
      .upsert(
        {
          user_id: userId,
          reflection_date: date,
          user_text: day.userText,
          control_reflection: day.controlReflection,
          peace_reflection: day.peaceReflection,
          today_action: day.todayAction,
          evening_joy: day.joy || null,
          evening_disturbance: day.disturbance || null,
          evening_choice: day.choice,
          evening_lesson: day.lesson,
          peace_rating: day.peaceRating,
          peace_score: peaceScore,
        },
        { onConflict: "user_id,reflection_date" }
      )
      .select("id")
      .single();

    if (error || !reflection) {
      console.error(`Failed to seed ${date}:`, error);
      continue;
    }

    await admin.from("themes").delete().eq("reflection_id", reflection.id);
    const themeRows = [
      ...extractThemes(day.joy).map((theme) => ({ user_id: userId!, reflection_id: reflection.id, theme, category: "joy" as const })),
      ...extractThemes(day.disturbance).map((theme) => ({ user_id: userId!, reflection_id: reflection.id, theme, category: "disturbance" as const })),
    ];
    if (themeRows.length > 0) {
      await admin.from("themes").insert(themeRows);
    }

    console.log(`Seeded ${date} (peace score ${peaceScore})`);
  }

  console.log("\nDone. Demo login:");
  console.log(`  email:    ${DEMO_EMAIL}`);
  console.log(`  password: ${DEMO_PASSWORD}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
