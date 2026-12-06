import { clamp } from "./utils";

export type PeaceScoreInputs = {
  /** The user's own 0-10 end-of-day rating, if given. */
  peaceRating: number | null;
  /** Whether they said they chose growth or fear when it mattered. */
  choice: "growth" | "fear" | null;
  /** Free text for joy vs. what disturbed their peace, used for a light word-count heuristic. */
  joyText: string | null;
  disturbanceText: string | null;
};

/**
 * A weighted blend of: the user's own rating (when given, 50% weight), their
 * choice-vs-fear answer (30%), and a light heuristic comparing how much they
 * wrote about joy vs. what disturbed their peace (20%). Explicitly a
 * personal reflection indicator, never a clinical or diagnostic measurement.
 */
export function calculatePeaceScore(input: PeaceScoreInputs): number {
  const parts: Array<{ value: number; weight: number }> = [];

  if (input.peaceRating !== null) {
    parts.push({ value: clamp(input.peaceRating, 0, 10) * 10, weight: 0.5 });
  }

  if (input.choice !== null) {
    parts.push({ value: input.choice === "growth" ? 80 : 35, weight: 0.3 });
  }

  const joyLen = input.joyText?.trim().length ?? 0;
  const disturbanceLen = input.disturbanceText?.trim().length ?? 0;
  if (joyLen + disturbanceLen > 0) {
    const ratio = joyLen / (joyLen + disturbanceLen);
    parts.push({ value: ratio * 100, weight: 0.2 });
  }

  if (parts.length === 0) return 60; // neutral default before any signal exists

  const totalWeight = parts.reduce((sum, p) => sum + p.weight, 0);
  const weighted = parts.reduce((sum, p) => sum + p.value * p.weight, 0) / totalWeight;

  return Math.round(clamp(weighted, 0, 100));
}

/** Returns an i18n key under `patterns.peaceMessage.*` — never hardcode copy here. */
export function peaceScoreMessageKey(score: number): string {
  if (score >= 75) return "patterns.peaceMessage.steady";
  if (score >= 50) return "patterns.peaceMessage.mixed";
  return "patterns.peaceMessage.difficult";
}
