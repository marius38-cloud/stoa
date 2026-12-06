import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getServerTranslator } from "@/lib/i18n/server";
import { WISDOM_TOPICS } from "@/lib/wisdom/lessons";

export default async function WisdomPage() {
  const { t } = await getServerTranslator();

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      <h1 className="font-serif text-2xl font-medium text-ink">{t("wisdom.title")}</h1>

      <div className="flex flex-col gap-2.5">
        {WISDOM_TOPICS.map(({ id }) => (
          <Link
            key={id}
            href={`/wisdom/${id}`}
            className="flex items-center justify-between rounded-2xl border border-border bg-paper-raised p-4 shadow-card"
          >
            <div>
              <p className="font-serif text-lg font-medium text-ink">{t(`wisdom.topics.${id}`)}</p>
              <p className="mt-0.5 line-clamp-1 text-sm text-ink-faint">{t(`wisdomContent.${id}.framing`)}</p>
            </div>
            <ChevronRight size={18} className="shrink-0 text-ink-faint" />
          </Link>
        ))}
      </div>
    </div>
  );
}
