"use client";

import { useState, useTransition } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { locales, localeNames, type Locale } from "@/lib/i18n/config";
import { completeOnboarding } from "./actions";

const GOAL_KEYS = ["control", "peace", "clarity", "resilience", "contentment", "presence"] as const;
const TRIGGER_KEYS = [
  "work",
  "money",
  "relationships",
  "health",
  "uncertainty",
  "otherPeople",
  "time",
  "comparison",
] as const;

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
        selected
          ? "border-accent bg-accent-soft text-accent"
          : "border-border bg-paper-raised text-ink-soft hover:border-accent/50"
      }`}
    >
      {label}
    </button>
  );
}

export function OnboardingWizard() {
  const { t, locale, setLocale } = useLocale();
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<Set<string>>(new Set());
  const [triggers, setTriggers] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();

  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, key: string) => {
    const next = new Set(set);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setter(next);
  };

  const finish = () => {
    startTransition(async () => {
      await completeOnboarding({
        goals: Array.from(goals),
        triggers: Array.from(triggers),
        language: locale,
      });
    });
  };

  if (step === 0) {
    return (
      <div className="flex min-h-[70dvh] flex-col justify-center text-center animate-fade-up">
        <h1 className="mb-3 font-serif text-3xl font-medium leading-snug text-ink">
          {t("onboarding.welcomeHeadline")}
        </h1>
        <p className="mb-10 text-ink-soft">{t("onboarding.welcomeSub")}</p>
        <button
          type="button"
          onClick={() => setStep(1)}
          className="w-full rounded-xl bg-accent px-4 py-3.5 font-medium text-paper-raised transition-opacity hover:opacity-90"
        >
          {t("onboarding.welcomeCta")}
        </button>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="flex min-h-[70dvh] flex-col animate-fade-up">
        <div className="flex-1">
          <h1 className="mb-1 font-serif text-2xl font-medium text-ink">{t("onboarding.goalsTitle")}</h1>
          <p className="mb-6 text-sm text-ink-faint">{t("onboarding.goalsSub")}</p>
          <div className="flex flex-wrap gap-2">
            {GOAL_KEYS.map((key) => (
              <Chip
                key={key}
                label={t(`onboarding.goals.${key}`)}
                selected={goals.has(key)}
                onClick={() => toggle(goals, setGoals, key)}
              />
            ))}
          </div>
        </div>
        <StepNav onBack={() => setStep(0)} onNext={() => setStep(2)} t={t} />
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="flex min-h-[70dvh] flex-col animate-fade-up">
        <div className="flex-1">
          <h1 className="mb-1 font-serif text-2xl font-medium text-ink">{t("onboarding.triggersTitle")}</h1>
          <p className="mb-6 text-sm text-ink-faint">{t("onboarding.triggersSub")}</p>
          <div className="flex flex-wrap gap-2">
            {TRIGGER_KEYS.map((key) => (
              <Chip
                key={key}
                label={t(`onboarding.triggers.${key}`)}
                selected={triggers.has(key)}
                onClick={() => toggle(triggers, setTriggers, key)}
              />
            ))}
          </div>
        </div>
        <StepNav onBack={() => setStep(1)} onNext={() => setStep(3)} t={t} />
      </div>
    );
  }

  return (
    <div className="flex min-h-[70dvh] flex-col animate-fade-up">
      <div className="flex-1">
        <h1 className="mb-1 font-serif text-2xl font-medium text-ink">{t("onboarding.languageTitle")}</h1>
        <p className="mb-6 text-sm text-ink-faint">{t("onboarding.languageSub")}</p>
        <div className="flex flex-col gap-2">
          {locales.map((code: Locale) => (
            <button
              key={code}
              type="button"
              onClick={() => setLocale(code)}
              className={`rounded-xl border px-4 py-3 text-left font-medium transition-colors ${
                locale === code
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-paper-raised text-ink-soft"
              }`}
            >
              {localeNames[code]}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={() => setStep(2)}
          className="rounded-xl border border-border px-4 py-3 font-medium text-ink-soft"
        >
          {t("common.back")}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={finish}
          className="flex-1 rounded-xl bg-accent px-4 py-3 font-medium text-paper-raised transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? t("common.loading") : t("onboarding.finish")}
        </button>
      </div>
    </div>
  );
}

function StepNav({
  onBack,
  onNext,
  t,
}: {
  onBack: () => void;
  onNext: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="mt-8 flex gap-3">
      <button
        type="button"
        onClick={onBack}
        className="rounded-xl border border-border px-4 py-3 font-medium text-ink-soft"
      >
        {t("common.back")}
      </button>
      <button
        type="button"
        onClick={onNext}
        className="flex-1 rounded-xl bg-accent px-4 py-3 font-medium text-paper-raised transition-opacity hover:opacity-90"
      >
        {t("onboarding.next")}
      </button>
    </div>
  );
}
