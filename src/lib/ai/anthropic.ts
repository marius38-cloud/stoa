import Anthropic from "@anthropic-ai/sdk";
import {
  MONTHLY_REVIEW_SYSTEM_PROMPT,
  REFLECTION_SYSTEM_PROMPT,
  WEEKLY_REVIEW_SYSTEM_PROMPT,
  buildReflectionUserPrompt,
  languageNameFor,
} from "./prompts";
import type {
  AIProvider,
  MonthlyReviewOutput,
  ReflectionInput,
  ReflectionOutput,
  ReviewInput,
  WeeklyReviewOutput,
} from "./types";

const MODEL = "claude-sonnet-4-5";

function extractToolInput(message: Anthropic.Message, toolName: string): unknown {
  const block = message.content.find(
    (b): b is Anthropic.ToolUseBlock => b.type === "tool_use" && b.name === toolName
  );
  if (!block) throw new Error(`Anthropic response missing expected tool_use block "${toolName}"`);
  return block.input;
}

/**
 * Real AI provider. Uses tool-forced calls (tool_choice: {type: "tool", ...})
 * to get structured JSON back reliably, rather than parsing free text out of
 * a normal response.
 */
export class AnthropicProvider implements AIProvider {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  async reflect({ userText, locale, recentThemes }: ReflectionInput): Promise<ReflectionOutput> {
    const reflectionTool: Anthropic.Tool = {
      name: "submit_reflection",
      description: "Submit the structured daily reflection.",
      input_schema: {
        type: "object",
        properties: {
          control_reflection: { type: "string", description: "The Epictetus-lens reflection, 1-3 sentences." },
          peace_reflection: { type: "string", description: "The Epicurus-lens reflection, 1-3 sentences." },
          today_action: { type: "string", description: "One concrete, specific, doable-today action." },
        },
        required: ["control_reflection", "peace_reflection", "today_action"],
      },
    };

    const message = await this.client.messages.create({
      model: MODEL,
      max_tokens: 600,
      system: REFLECTION_SYSTEM_PROMPT.replace("{{language}}", languageNameFor(locale)),
      messages: [{ role: "user", content: buildReflectionUserPrompt(userText, recentThemes) }],
      tools: [reflectionTool],
      tool_choice: { type: "tool", name: "submit_reflection" },
    });

    const input = extractToolInput(message, "submit_reflection") as {
      control_reflection: string;
      peace_reflection: string;
      today_action: string;
    };

    return {
      controlReflection: input.control_reflection,
      peaceReflection: input.peace_reflection,
      todayAction: input.today_action,
    };
  }

  async weeklyReview({ locale, entries }: ReviewInput): Promise<WeeklyReviewOutput> {
    const tool: Anthropic.Tool = {
      name: "submit_weekly_review",
      description: "Submit the weekly review.",
      input_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          experiment: { type: "string" },
        },
        required: ["summary", "experiment"],
      },
    };

    const message = await this.client.messages.create({
      model: MODEL,
      max_tokens: 500,
      system: WEEKLY_REVIEW_SYSTEM_PROMPT.replace("{{language}}", languageNameFor(locale)),
      messages: [{ role: "user", content: JSON.stringify(entries) }],
      tools: [tool],
      tool_choice: { type: "tool", name: "submit_weekly_review" },
    });

    return extractToolInput(message, "submit_weekly_review") as WeeklyReviewOutput;
  }

  async monthlyReview({ locale, entries }: ReviewInput): Promise<MonthlyReviewOutput> {
    const tool: Anthropic.Tool = {
      name: "submit_monthly_review",
      description: "Submit the 30-day reflection.",
      input_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          answers: {
            type: "object",
            properties: {
              joy: { type: "string" },
              worryPattern: { type: "string" },
              growthOverFear: { type: "string" },
              fearWon: { type: "string" },
              newUnderstanding: { type: "string" },
              relationshipGrew: { type: "string" },
              controlledWell: { type: "string" },
              stillAccepting: { type: "string" },
              morePleasure: { type: "string" },
              oneSentence: { type: "string" },
              fiveYears: { type: "string" },
            },
            required: [
              "joy",
              "worryPattern",
              "growthOverFear",
              "fearWon",
              "newUnderstanding",
              "relationshipGrew",
              "controlledWell",
              "stillAccepting",
              "morePleasure",
              "oneSentence",
              "fiveYears",
            ],
          },
        },
        required: ["summary", "answers"],
      },
    };

    const message = await this.client.messages.create({
      model: MODEL,
      max_tokens: 1200,
      system: MONTHLY_REVIEW_SYSTEM_PROMPT.replace("{{language}}", languageNameFor(locale)),
      messages: [{ role: "user", content: JSON.stringify(entries) }],
      tools: [tool],
      tool_choice: { type: "tool", name: "submit_monthly_review" },
    });

    return extractToolInput(message, "submit_monthly_review") as MonthlyReviewOutput;
  }
}
