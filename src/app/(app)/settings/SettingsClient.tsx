"use client";

import { useState, useTransition } from "react";
import { Download, LogOut } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { locales, localeNames, type Locale } from "@/lib/i18n/config";
import { signOut } from "@/app/(auth)/actions";
import { updatePreferences, deleteAccount } from "./actions";

type Theme = "light" | "dark" | "system";

function applyThemeToDocument(theme: Theme) {
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
}

export function SettingsClient({
  email,
  initialTheme,
  initialMorningReminder,
  initialEveningReminder,
}: {
  email: string;
  locale: string;
  initialTheme: Theme;
  initialMorningReminder: boolean;
  initialEveningReminder: boolean;
}) {
  const { t, locale, setLocale } = useLocale();
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [morningReminder, setMorningReminder] = useState(initialMorningReminder);
  const [eveningReminder, setEveningReminder] = useState(initialEveningReminder);
  const [isPending, startTransition] = useTransition();

  const onLanguage = (code: Locale) => {
    setLocale(code);
    startTransition(async () => {
      await updatePreferences({ language: code });
    });
  };

  const onTheme = (next: Theme) => {
    setTheme(next);
    applyThemeToDocument(next);
    startTransition(async () => {
      await updatePreferences({ theme: next });
    });
  };

  const onMorningReminder = (checked: boolean) => {
    setMorningReminder(checked);
    startTransition(async () => {
      await updatePreferences({ morningReminderEnabled: checked });
    });
  };

  const onEveningReminder = (checked: boolean) => {
    setEveningReminder(checked);
    startTransition(async () => {
      await updatePreferences({ eveningReminderEnabled: checked });
    });
  };

  const onDeleteAccount = () => {
    if (!window.confirm(t("settings.deleteConfirm"))) return;
    startTransition(async () => {
      await deleteAccount();
    });
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      <h1 className="font-serif text-2xl font-medium text-ink">{t("settings.title")}</h1>

      <section>
        <p className="mb-2 text-sm font-medium text-ink">{t("settings.language")}</p>
        <div className="flex flex-wrap gap-2">
          {locales.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onLanguage(code)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                locale === code
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-paper-raised text-ink-soft"
              }`}
            >
              {localeNames[code]}
            </button>
          ))}
        </div>
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-ink">{t("settings.theme")}</p>
        <div className="flex gap-2">
          {(["light", "dark", "system"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onTheme(option)}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                theme === option
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-paper-raised text-ink-soft"
              }`}
            >
              {t(`settings.theme${option.charAt(0).toUpperCase()}${option.slice(1)}`)}
            </button>
          ))}
        </div>
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-ink">{t("settings.notifications")}</p>
        <div className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-paper-raised">
          <label className="flex items-center justify-between px-4 py-3.5">
            <span className="text-sm text-ink">{t("settings.morningReminder")}</span>
            <input
              type="checkbox"
              checked={morningReminder}
              onChange={(e) => onMorningReminder(e.target.checked)}
              className="h-5 w-5 accent-[var(--accent)]"
            />
          </label>
          <label className="flex items-center justify-between px-4 py-3.5">
            <span className="text-sm text-ink">{t("settings.eveningReminder")}</span>
            <input
              type="checkbox"
              checked={eveningReminder}
              onChange={(e) => onEveningReminder(e.target.checked)}
              className="h-5 w-5 accent-[var(--accent)]"
            />
          </label>
        </div>
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-ink">{t("settings.data")}</p>
        <a
          href="/api/export-data"
          className="flex items-center gap-2 rounded-xl border border-border bg-paper-raised px-4 py-3 text-sm font-medium text-ink-soft"
        >
          <Download size={16} /> {t("settings.exportData")}
        </a>
      </section>

      <section>
        <p className="mb-2 text-sm font-medium text-ink">{t("settings.account")}</p>
        {email && <p className="mb-3 text-sm text-ink-faint">{email}</p>}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => startTransition(() => signOut())}
            disabled={isPending}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-paper-raised px-4 py-3 text-sm font-medium text-ink-soft disabled:opacity-60"
          >
            <LogOut size={16} /> {t("auth.signOutCta")}
          </button>
          <button
            type="button"
            onClick={onDeleteAccount}
            disabled={isPending}
            className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger disabled:opacity-60"
          >
            {t("settings.deleteAccount")}
          </button>
        </div>
      </section>
    </div>
  );
}
