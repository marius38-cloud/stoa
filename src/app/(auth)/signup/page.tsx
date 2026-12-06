import Link from "next/link";
import { getServerTranslator } from "@/lib/i18n/server";
import { signup } from "../actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string; email?: string }>;
}) {
  const { t } = await getServerTranslator();
  const { error, sent, email } = await searchParams;

  if (sent) {
    return (
      <div className="text-center">
        <h1 className="mb-3 font-serif text-xl font-medium text-ink">{t("auth.confirmEmailTitle")}</h1>
        <p className="text-sm text-ink-soft">{t("auth.confirmEmailBody", { email: email ?? "" })}</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 font-serif text-xl font-medium text-ink">{t("auth.signupTitle")}</h1>

      {error && (
        <p className="mb-4 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{t("auth.error")}</p>
      )}

      <form action={signup} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm text-ink-soft">
          {t("auth.email")}
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            className="rounded-xl border border-border bg-paper px-3.5 py-2.5 text-ink outline-none focus:border-accent"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-ink-soft">
          {t("auth.password")}
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="rounded-xl border border-border bg-paper px-3.5 py-2.5 text-ink outline-none focus:border-accent"
          />
        </label>
        <button
          type="submit"
          className="mt-2 rounded-xl bg-accent px-4 py-3 text-center font-medium text-paper-raised transition-opacity hover:opacity-90"
        >
          {t("auth.signupCta")}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-soft">
        {t("auth.haveAccount")}{" "}
        <Link href="/login" className="font-medium text-accent">
          {t("auth.loginLink")}
        </Link>
      </p>
    </div>
  );
}
