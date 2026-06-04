"use client";

import { useTransition } from "react";

import {
  replacePathLocale,
  type Locale,
} from "@/lib/i18n/config";
import { storeLocaleScrollPosition } from "@/lib/i18n/locale-scroll";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

type Props = {
  locale: Locale;
  pathname: string;
};

export default function LanguageSwitch({ locale, pathname }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const dictionary = getDictionary(locale);

  return (
    <div
      className="inline-flex items-center rounded-full border border-border/80 bg-background/92 p-1 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      aria-label={dictionary.nav.language}
    >
      {(["en", "zh"] as const).map((targetLocale) => {
        const isActive = locale === targetLocale;
        const nextHref = replacePathLocale(pathname, targetLocale);

        return (
          <button
            key={targetLocale}
            type="button"
            disabled={isPending || isActive}
            aria-pressed={isActive}
            aria-busy={isPending && !isActive}
            className={cn(
              "inline-flex min-h-11 min-w-16 items-center justify-center rounded-full px-3.5 py-2.5 text-sm font-medium transition-all disabled:pointer-events-none",
              isActive
                ? "bg-secondary text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
              isPending ? "opacity-75" : "",
            )}
            onClick={() => {
              if (isActive) {
                return;
              }

              storeLocaleScrollPosition();

              startTransition(() => {
                router.push(nextHref, { scroll: false });
              });
            }}
          >
            {isPending && !isActive ? (
              <span className="flex items-center gap-2">
                <span className="size-3 animate-spin rounded-full border border-current border-t-transparent" />
                <span className="hidden sm:inline">
                  {dictionary.nav.switchingLanguage}
                </span>
                <span className="sm:hidden">
                  {targetLocale === "en"
                    ? dictionary.nav.english
                    : dictionary.nav.chinese}
                </span>
              </span>
            ) : targetLocale === "en" ? (
              dictionary.nav.english
            ) : (
              dictionary.nav.chinese
            )}
          </button>
        );
      })}
    </div>
  );
}
