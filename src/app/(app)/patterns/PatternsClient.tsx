"use client";

import { useState, useTransition } from "react";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { PatternStats } from "@/lib/patterns";
import { peaceScoreMessageKey } from "@/lib/peace-score";
import { generateMonthlyReview, generateWeeklyReview } from "./actions";

const MONTHLY_QUESTION_KEYS = [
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
] as const;

type WeeklyReview = { summary: string; experiment: string };
type MonthlyReview = { summary: string; answers: Record<string, string> };

function ThemeList({ items, t }: { items: Array<{ theme: string; count: number }>; t: (k: string) => string }) {
  if (items.length === 0) return <p className="text-sm text-ink-faint">—</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ theme, count }) => (
        <span
          key={theme}
          className="rounded-full border border-border bg-paper px-3 py-1.5 text-sm text-ink-soft"
        >
          {t(`patterns.themeLabels.${theme}`)} <span className="text-ink-faint">· {count}</span>
        </span>
      ))}
    </div>
  );
}

export function PatternsClient({
  stats,
  latestWeekly,
  latestMonthly,
}: {
  stats: PatternStats | null;
  locale: string;
  latestWeekly: WeeklyReview | null;
  latestMonthly: MonthlyReview | null;
}) {
  const { t } = useLocale();
  const [weekly, setWeekly] = useState(latestWeekly);
  const [monthly, setMonthly] = useState(latestMonthly);
  const [weeklyError, setWeeklyError] = useState(false);
  const [monthlyError, setMonthlyError] = useState(false);
  const [isWeeklyPending, startWeekly] = useTransition();
  const [isMonthlyPending, startMonthly] = useTransition();

  const onWeekly = () => {
    setWeeklyError(false);
    startWeekly(async () => {
      const result = await generateWeeklyReview();
      if ("error" in result) {
        setWeeklyError(true);
        return;
      }
      setWeekly(result);
    });
  };

  const onMonthly = () => {
    setMonthlyError(false);
    startMonthly(async () => {
      const result = await generateMonthlyReview();
      if ("error" in result) {
        setMonthlyError(true);
        return;
      }
      setMonthly(result);
    });
  };

  if (!stats || stats.peaceScoreTrend.length === 0) {
    return (
      <div className="flex flex-col animate-fade-up">
        <h1 className="mb-6 font-serif text-2xl font-medium text-ink">{t("patterns.title")}</h1>
        <p className="py-10 text-center text-sm text-ink-faint">{t("patterns.noDataYet")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      <h1 className="font-serif text-2xl font-medium text-ink">{t("patterns.title")}</h1>

      <div className="rounded-2xl border border-border bg-paper-raised p-5 shadow-card">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-faint">
          {t("patterns.peaceScoreLabel")}
        </p>
        <div className="flex items-end justify-between">
          <span className="font-serif text-4xl font-medium text-ink">{stats.averagePeaceScore ?? "—"}</span>
          {stats.peaceScoreTrend.length > 1 && (
            <div className="h-12 w-28">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.peaceScoreTrend}>
                  <YAxis domain={[0, 100]} hide />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        {stats.averagePeaceScore !== null && (
          <p className="mt-2 text-sm text-ink-soft">{t(peaceScoreMessageKey(stats.averagePeaceScore))}</p>
        )}
        <p className="mt-3 text-xs text-ink-faint">{t("patterns.peaceScoreDisclaimer")}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {stats.percentOutsideControl !== null && (
          <div className="rounded-2xl border border-border bg-paper-raised p-4">
            <span className="font-serif text-2xl font-medium text-control">{stats.percentOutsideControl}%</span>
            <p className="mt-1 text-xs leading-snug text-ink-soft">{t("patterns.controlStat")}</p>
          </div>
        )}
        {stats.percentChoseGrowth !== null && (
          <div className="rounded-2xl border border-border bg-paper-raised p-4">
            <span className="font-serif text-2xl font-medium text-peace">{stats.percentChoseGrowth}%</span>
            <p className="mt-1 text-xs leading-snug text-ink-soft">{t("patterns.choiceStat")}</p>
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-ink">{t("patterns.joySources")}</p>
        <ThemeList items={stats.joySources} t={t} />
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-ink">{t("patterns.disturbances")}</p>
        <ThemeList items={stats.disturbances} t={t} />
      </div>

      <div className="rounded-2xl border border-border bg-paper-raised p-5">
        <p className="mb-3 font-serif text-lg font-medium text-ink">{t("patterns.weeklyReviewTitle")}</p>
        {weekly ? (
          <div className="flex flex-col gap-3">
            <p className="text-ink">{weekly.summary}</p>
            <div className="rounded-xl bg-accent-soft p-3.5">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">
                {t("patterns.experimentLabel")}
              </p>
              <p className="text-ink">{weekly.experiment}</p>
            </div>
          </div>
        ) : (
          <>
            {weeklyError && <p className="mb-3 text-sm text-danger">{t("patterns.reviewNoData")}</p>}
            <button
              type="button"
              disabled={isWeeklyPending}
              onClick={onWeekly}
              className="w-full rounded-xl bg-accent px-4 py-3 text-center font-medium text-paper-raised disabled:opacity-60"
            >
              {isWeeklyPending ? t("common.loading") : t("patterns.weeklyReviewCta")}
            </button>
          </>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-paper-raised p-5">
        <p className="mb-3 font-serif text-lg font-medium text-ink">{t("patterns.monthlyReviewTitle")}</p>
        {monthly ? (
          <div className="flex flex-col gap-4">
            <p className="text-ink">{monthly.summary}</p>
            <div className="flex flex-col gap-3">
              {MONTHLY_QUESTION_KEYS.map((key) =>
                monthly.answers[key] ? (
                  <div key={key}>
                    <p className="text-xs font-medium text-ink-faint">{t(`patterns.monthlyQuestions.${key}`)}</p>
                    <p className="text-sm text-ink">{monthly.answers[key]}</p>
                  </div>
                ) : null
              )}
            </div>
          </div>
        ) : (
          <>
            {monthlyError && <p className="mb-3 text-sm text-danger">{t("patterns.reviewNoData")}</p>}
            <button
              type="button"
              disabled={isMonthlyPending}
              onClick={onMonthly}
              className="w-full rounded-xl bg-accent px-4 py-3 text-center font-medium text-paper-raised disabled:opacity-60"
            >
              {isMonthlyPending ? t("common.loading") : t("patterns.monthlyReviewCta")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
