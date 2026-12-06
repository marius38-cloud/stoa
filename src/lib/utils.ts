import { twMerge } from "tailwind-merge";

/**
 * Joins conditional class names AND resolves conflicting Tailwind utilities
 * (e.g. a component's default `bg-paper-raised` vs. a caller's override
 * `bg-accent-soft`) so the last one specified wins — plain string
 * concatenation can't guarantee that, since Tailwind's generated CSS order
 * doesn't follow class-attribute order.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(" "));
}

/** YYYY-MM-DD in the given timezone-agnostic local sense (calendar date only). */
export function toDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function formatDayLabel(dateKey: string, locale: string): string {
  const date = new Date(`${dateKey}T00:00:00`);
  return new Intl.DateTimeFormat(locale, { month: "long", day: "numeric" }).format(date);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
