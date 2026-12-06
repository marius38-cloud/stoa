"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, BookOpen, LineChart, Scroll, Settings } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/today", key: "today", Icon: Sun },
  { href: "/journal", key: "journal", Icon: BookOpen },
  { href: "/patterns", key: "patterns", Icon: LineChart },
  { href: "/wisdom", key: "wisdom", Icon: Scroll },
  { href: "/settings", key: "settings", Icon: Settings },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useLocale();

  return (
    <nav className="sticky bottom-0 z-10 border-t border-border bg-paper-raised/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-2">
        {TABS.map(({ href, key, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                active ? "text-accent" : "text-ink-faint"
              )}
            >
              <Icon size={22} strokeWidth={active ? 2.25 : 1.75} />
              {t(`nav.${key}`)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
