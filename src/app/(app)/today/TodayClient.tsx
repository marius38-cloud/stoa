"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { ReflectionOutput } from "@/lib/ai";
import { submitReflection } from "./actions";

export function TodayClient({
  greeting,
  masterPrinciple,
  initialReflection,
}: {
  greeting: string;
  masterPrinciple: string;
  initialReflection: ReflectionOutput | null;
}) {
  const { t } = useLocale();
  const [reflection, setReflection] = useState<ReflectionOutput | null>(initialReflection);
  const [text, setText] = useState("");
  const [error, setError] = useState(false);
  const [isPending, startTransition] = useTransition();

  const onSubmit = () => {
    setError(false);
    startTransition(async () => {
      const result = await submitReflection(text);
      if ("error" in result) {
        setError(true);
        return;
      }
      setReflection(result);
    });
  };

  return (
    <div className="flex flex-col animate-fade-up">
      <header className="mb-8">
        <h1 className="font-serif text-2xl font-medium text-ink">{greeting}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-faint">{masterPrinciple}</p>
      </header>

      {reflection ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-soft">{t("today.alreadyReflected")}</p>

          <div className="rounded-2xl border border-border bg-paper-raised p-5 shadow-card">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-control">
              {t("reflection.controlLabel")}
            </p>
            <p className="text-ink">{reflection.controlReflection}</p>
          </div>

          <div className="rounded-2xl border border-border bg-paper-raised p-5 shadow-card">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-peace">
              {t("reflection.peaceLabel")}
            </p>
            <p className="text-ink">{reflection.peaceReflection}</p>
          </div>

          <div className="rounded-2xl border border-border bg-accent-soft p-5">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
              {t("reflection.actionLabel")}
            </p>
            <p className="text-ink">{reflection.todayAction}</p>
          </div>

          <div className="mt-2 flex flex-col gap-2.5">
            <Link
              href="/reset"
              className="rounded-xl border border-border bg-paper-raised px-4 py-3 text-center font-medium text-ink-soft"
            >
              {t("today.resetCta")}
            </Link>
            <Link
              href="/evening"
              className="rounded-xl bg-accent px-4 py-3 text-center font-medium text-paper-raised transition-opacity hover:opacity-90"
            >
              {t("today.eveningCta")}
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm text-ink-soft">{t("today.promptLabel")}</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("today.placeholder")}
              rows={5}
              className="resize-none rounded-2xl border border-border bg-paper-raised p-4 text-ink outline-none focus:border-accent"
            />
          </label>

          {error && (
            <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{t("today.reflectError")}</p>
          )}

          <button
            type="button"
            disabled={isPending || !text.trim()}
            onClick={onSubmit}
            className="rounded-xl bg-accent px-4 py-3.5 text-center font-medium text-paper-raised transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? t("today.loading") : t("today.reflectCta")}
          </button>

          <Link
            href="/reset"
            className="rounded-xl border border-border bg-paper-raised px-4 py-3 text-center font-medium text-ink-soft"
          >
            {t("today.resetCta")}
          </Link>
        </div>
      )}
    </div>
  );
}
