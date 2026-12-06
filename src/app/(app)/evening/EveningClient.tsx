"use client";

import { useState, useTransition } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { submitEveningCheckIn } from "./actions";

export function EveningClient() {
  const { t } = useLocale();
  const [joy, setJoy] = useState("");
  const [disturbance, setDisturbance] = useState("");
  const [choice, setChoice] = useState<"growth" | "fear" | null>(null);
  const [lesson, setLesson] = useState("");
  const [peaceRating, setPeaceRating] = useState(6);
  const [error, setError] = useState(false);
  const [isPending, startTransition] = useTransition();

  const onSubmit = () => {
    setError(false);
    startTransition(async () => {
      const result = await submitEveningCheckIn({ joy, disturbance, choice, lesson, peaceRating });
      if (result?.error) setError(true);
    });
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      <h1 className="font-serif text-2xl font-medium text-ink">{t("evening.title")}</h1>

      <label className="flex flex-col gap-2">
        <span className="text-sm text-ink-soft">{t("evening.joyQuestion")}</span>
        <textarea
          value={joy}
          onChange={(e) => setJoy(e.target.value)}
          rows={2}
          className="resize-none rounded-2xl border border-border bg-paper-raised p-4 text-ink outline-none focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm text-ink-soft">{t("evening.disturbanceQuestion")}</span>
        <textarea
          value={disturbance}
          onChange={(e) => setDisturbance(e.target.value)}
          rows={2}
          className="resize-none rounded-2xl border border-border bg-paper-raised p-4 text-ink outline-none focus:border-accent"
        />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-sm text-ink-soft">{t("evening.choiceQuestion")}</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setChoice("growth")}
            className={`flex-1 rounded-xl border px-4 py-3 font-medium transition-colors ${
              choice === "growth"
                ? "border-accent bg-accent-soft text-accent"
                : "border-border bg-paper-raised text-ink-soft"
            }`}
          >
            {t("evening.choiceGrowth")}
          </button>
          <button
            type="button"
            onClick={() => setChoice("fear")}
            className={`flex-1 rounded-xl border px-4 py-3 font-medium transition-colors ${
              choice === "fear"
                ? "border-danger bg-danger-soft text-danger"
                : "border-border bg-paper-raised text-ink-soft"
            }`}
          >
            {t("evening.choiceFear")}
          </button>
        </div>
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-sm text-ink-soft">{t("evening.lessonQuestion")}</span>
        <textarea
          value={lesson}
          onChange={(e) => setLesson(e.target.value)}
          rows={2}
          className="resize-none rounded-2xl border border-border bg-paper-raised p-4 text-ink outline-none focus:border-accent"
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm text-ink-soft">
          {t("evening.peaceRatingLabel")} — {peaceRating}/10
        </span>
        <input
          type="range"
          min={0}
          max={10}
          value={peaceRating}
          onChange={(e) => setPeaceRating(Number(e.target.value))}
          className="accent-[var(--accent)]"
        />
      </label>

      {error && (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{t("auth.error")}</p>
      )}

      <button
        type="button"
        disabled={isPending}
        onClick={onSubmit}
        className="rounded-xl bg-accent px-4 py-3.5 text-center font-medium text-paper-raised transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {isPending ? t("common.loading") : t("evening.submit")}
      </button>
    </div>
  );
}
