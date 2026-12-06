"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const STEP_KEYS = ["control", "fear", "pleasure", "people", "presence"] as const;

export function ResetClient() {
  const { t } = useLocale();
  const router = useRouter();
  const [step, setStep] = useState(-1); // -1 = intro

  if (step === -1) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center animate-fade-up">
        <h1 className="mb-6 font-serif text-2xl font-medium text-ink">{t("reset.title")}</h1>
        <button
          type="button"
          onClick={() => setStep(0)}
          className="w-full rounded-xl bg-accent px-4 py-3.5 font-medium text-paper-raised transition-opacity hover:opacity-90"
        >
          {t("reset.start")}
        </button>
      </div>
    );
  }

  if (step >= STEP_KEYS.length) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center animate-fade-up">
        <p className="mb-8 font-serif text-xl font-medium text-ink">{t("reset.finish")}</p>
        <button
          type="button"
          onClick={() => router.push("/today")}
          className="w-full rounded-xl bg-accent px-4 py-3.5 font-medium text-paper-raised transition-opacity hover:opacity-90"
        >
          {t("common.done")}
        </button>
      </div>
    );
  }

  const key = STEP_KEYS[step];

  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center animate-fade-up">
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-faint">
        {step + 1} / {STEP_KEYS.length}
      </p>
      <p className="mb-10 font-serif text-xl font-medium leading-snug text-ink">{t(`reset.${key}`)}</p>
      <button
        type="button"
        onClick={() => setStep((s) => s + 1)}
        className="w-full rounded-xl bg-accent px-4 py-3.5 font-medium text-paper-raised transition-opacity hover:opacity-90"
      >
        {t("reset.next")}
      </button>
    </div>
  );
}
