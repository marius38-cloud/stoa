import type {
  AIProvider,
  MonthlyReviewOutput,
  ReflectionInput,
  ReflectionOutput,
  WeeklyReviewOutput,
} from "./types";

/**
 * Deterministic, template-based provider used whenever ANTHROPIC_API_KEY is
 * unset. It keeps the whole product loop (onboarding -> reflection ->
 * journal -> patterns) testable with zero AI credentials.
 */
export class MockAIProvider implements AIProvider {
  async reflect({ userText }: ReflectionInput): Promise<ReflectionOutput> {
    const hint = userText.trim().slice(0, 60);
    return {
      controlReflection: `Look at what you wrote${
        hint ? ` — "${hint}${userText.length > 60 ? "…" : ""}"` : ""
      } and sort it in two piles: your choices and reactions, and everything else. Only the first pile is yours to work on today.`,
      peaceReflection:
        "Somewhere in today there's an ordinary, available pleasure — a meal, a quiet minute, a conversation. It doesn't need to be earned first.",
      todayAction: "Before you close this app, name one thing from today that was actually in your control, out loud.",
    };
  }

  async weeklyReview(): Promise<WeeklyReviewOutput> {
    return {
      summary:
        "This week had its usual mix: some days felt steady, some pulled at your attention more than they deserved. Looking back, most of what unsettled you was about other people's choices or timing, not yours — worth noticing.",
      experiment: "Next week, before reacting to something outside your control, pause and name it as such first.",
    };
  }

  async monthlyReview(): Promise<MonthlyReviewOutput> {
    return {
      summary:
        "Over the past month, a pattern shows up: steady days outnumbered hard ones, and the hard days were usually about things — other people, timing, outcomes — that were never fully yours to control. The simple pleasures held up better than expected.",
      answers: {
        joy: "Ordinary moments — a good conversation, a walk, a quiet evening — came up more than anything dramatic.",
        worryPattern: "Worry about things outside your control showed up again and again, usually about other people or timing.",
        growthOverFear: "Most often when you wrote something down instead of reacting right away.",
        fearWon: "Some evenings, tiredness made the easier reaction win.",
        newUnderstanding: "That a lot of what feels urgent in the moment turns out not to matter a day later.",
        relationshipGrew: "A relationship where you showed up consistently, even on harder days.",
        controlledWell: "How you responded, even when you couldn't control what happened.",
        stillAccepting: "That not everything needs a solution right away.",
        morePleasure: "The quiet, unplanned moments — make room for more of those on purpose.",
        oneSentence: "Most of what disturbed my peace was never mine to fix.",
        fiveYears: "The daily choices to respond with intention will matter more than any single outcome.",
      },
    };
  }
}
