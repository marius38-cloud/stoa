"use client";

import { useMemo, useState, useTransition } from "react";
import { Search, Pencil, Trash2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatDayLabel } from "@/lib/utils";
import { updateEntryText, deleteEntry } from "./actions";

type Entry = {
  id: string;
  date: string;
  userText: string;
  controlReflection: string;
  peaceReflection: string;
};

export function JournalClient({ entries, locale }: { entries: Entry[]; locale: string }) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [isPending, startTransition] = useTransition();
  const [localEntries, setLocalEntries] = useState(entries);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return localEntries;
    return localEntries.filter((e) => e.userText.toLowerCase().includes(q));
  }, [localEntries, query]);

  const startEdit = (entry: Entry) => {
    setEditingId(entry.id);
    setDraft(entry.userText);
  };

  const saveEdit = (id: string) => {
    startTransition(async () => {
      await updateEntryText(id, draft);
      setLocalEntries((prev) => prev.map((e) => (e.id === id ? { ...e, userText: draft.trim() } : e)));
      setEditingId(null);
    });
  };

  const remove = (id: string) => {
    if (!window.confirm(t("journal.deleteConfirm"))) return;
    startTransition(async () => {
      await deleteEntry(id);
      setLocalEntries((prev) => prev.filter((e) => e.id !== id));
    });
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      <h1 className="font-serif text-2xl font-medium text-ink">{t("journal.title")}</h1>

      <div className="relative">
        <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("journal.searchPlaceholder")}
          className="w-full rounded-xl border border-border bg-paper-raised py-2.5 pl-10 pr-3.5 text-ink outline-none focus:border-accent"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-faint">{t("journal.empty")}</p>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((entry) => (
            <div key={entry.id} className="rounded-2xl border border-border bg-paper-raised p-5 shadow-card">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-faint">
                {formatDayLabel(entry.date, locale)}
              </p>

              {editingId === entry.id ? (
                <div className="flex flex-col gap-3">
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    rows={3}
                    className="resize-none rounded-xl border border-border bg-paper p-3 text-ink outline-none focus:border-accent"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="flex-1 rounded-lg border border-border px-3 py-2 text-sm font-medium text-ink-soft"
                    >
                      {t("common.cancel")}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => saveEdit(entry.id)}
                      className="flex-1 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-paper-raised disabled:opacity-60"
                    >
                      {t("common.save")}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="mb-3 text-ink">{entry.userText}</p>
                  <div className="flex items-center justify-end gap-3 text-ink-faint">
                    <button
                      type="button"
                      onClick={() => startEdit(entry)}
                      className="flex items-center gap-1 text-xs font-medium hover:text-accent"
                    >
                      <Pencil size={14} /> {t("journal.editCta")}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(entry.id)}
                      className="flex items-center gap-1 text-xs font-medium hover:text-danger"
                    >
                      <Trash2 size={14} /> {t("journal.deleteCta")}
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
