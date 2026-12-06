import { getServerTranslator } from "@/lib/i18n/server";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { t } = await getServerTranslator();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper px-6 py-12">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 text-center">
          <span className="font-serif text-2xl font-medium text-ink">{t("common.appName")}</span>
        </div>
        <div className="rounded-2xl border border-border bg-paper-raised p-6 shadow-card sm:p-8">
          {children}
        </div>
        <p className="mt-6 text-center text-sm text-ink-faint">{t("auth.privacyNote")}</p>
      </div>
    </div>
  );
}
