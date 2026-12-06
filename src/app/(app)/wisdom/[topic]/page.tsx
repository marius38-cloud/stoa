import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getServerTranslator } from "@/lib/i18n/server";
import { getWisdomTopic } from "@/lib/wisdom/lessons";

export default async function WisdomTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic: topicId } = await params;
  const topic = getWisdomTopic(topicId);
  if (!topic) notFound();

  const { t } = await getServerTranslator();

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      <Link href="/wisdom" className="flex items-center gap-1 text-sm font-medium text-ink-soft">
        <ChevronLeft size={16} /> {t("common.back")}
      </Link>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-accent">
          {t(`wisdom.topics.${topic.id}`)}
        </p>
        <p className="font-serif text-xl leading-relaxed text-ink">{t(`wisdomContent.${topic.id}.framing`)}</p>
      </div>

      <div className="flex flex-col gap-3">
        {topic.quotes.map((quote, i) => (
          <blockquote
            key={i}
            className="rounded-2xl border border-border bg-paper-raised p-5 shadow-card"
          >
            <p className="font-serif text-lg italic leading-relaxed text-ink">&ldquo;{quote.text}&rdquo;</p>
            <footer className="mt-3 text-sm text-ink-faint">
              — {quote.author}, <cite className="not-italic">{quote.source}</cite>
            </footer>
          </blockquote>
        ))}
      </div>
    </div>
  );
}
