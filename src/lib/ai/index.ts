import type { AIProvider } from "./types";
import { AnthropicProvider } from "./anthropic";
import { MockAIProvider } from "./mock";

let cached: AIProvider | null = null;

/**
 * Every route calls only this function — never AnthropicProvider or
 * MockAIProvider directly. Swapping vendors later means adding one new class
 * that implements AIProvider and changing the one line below.
 */
export function getAIProvider(): AIProvider {
  if (cached) return cached;
  cached = process.env.ANTHROPIC_API_KEY ? new AnthropicProvider() : new MockAIProvider();
  return cached;
}

export type { AIProvider, ReflectionInput, ReflectionOutput, ReviewInput, WeeklyReviewOutput, MonthlyReviewOutput } from "./types";
