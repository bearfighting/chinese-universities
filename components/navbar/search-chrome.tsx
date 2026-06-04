import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

type Props = {
  href: string;
  locale: Locale;
  placeholder: string;
  compact: boolean;
};

export default function SearchChrome({
  href,
  locale,
  placeholder,
  compact,
}: Props) {
  const dictionary = getDictionary(locale);

  return (
    <Link
      href={href}
      className={cn(
        "group relative flex items-center gap-3 overflow-hidden rounded-full border border-border/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(246,246,246,0.94))] text-sm text-muted-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-px hover:border-border hover:text-foreground hover:shadow-[0_10px_28px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
        compact ? "h-11 px-3.5" : "h-11 px-4",
      )}
    >
      <span className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-[radial-gradient(circle_at_left,rgba(15,23,42,0.05),transparent_70%)] opacity-0 transition-opacity group-hover:opacity-100" />
      <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full bg-muted/80 text-foreground/70 transition-colors group-hover:bg-muted group-hover:text-foreground">
        <SearchIcon />
      </span>
      <span className="relative min-w-0 flex-1 truncate">
        {compact ? (
          <>
            <span className="truncate sm:hidden">
              {dictionary.nav.searchLabel}
            </span>
            <span className="hidden truncate sm:block md:hidden">
              {dictionary.nav.searchShort}
            </span>
            <span className="hidden truncate md:block">{placeholder}</span>
          </>
        ) : (
          <span className="flex items-center gap-2">
            <span className="font-medium text-foreground/85">
              {dictionary.nav.searchLabel}
            </span>
            <span className="truncate text-muted-foreground/95">
              {placeholder}
            </span>
          </span>
        )}
      </span>
      <span className="hidden h-5 w-px shrink-0 bg-border/80 2xl:block" />
      {!compact ? (
        <span className="hidden items-center gap-1.5 rounded-full border border-border/80 bg-background/90 px-2 py-1 text-[11px] font-medium tracking-[0.08em] text-muted-foreground 2xl:inline-flex">
          <kbd className="rounded border border-border/70 bg-muted/60 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-foreground/80">
            Ctrl
          </kbd>
          <kbd className="rounded border border-border/70 bg-muted/60 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-foreground/80">
            K
          </kbd>
        </span>
      ) : null}
      {compact ? (
        <span className="hidden items-center gap-1 rounded-full bg-muted px-2 py-1 text-[10px] font-medium tracking-[0.08em] text-muted-foreground lg:inline-flex xl:hidden">
          <span className="size-1.5 rounded-full bg-emerald-500/70" />
          Open
        </span>
      ) : null}
    </Link>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
