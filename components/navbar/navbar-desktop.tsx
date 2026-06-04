import Link from "next/link";

import LanguageSwitch from "@/components/navbar/language-switch";
import type { NavbarItem } from "@/components/navbar/nav-items";
import SearchChrome from "@/components/navbar/search-chrome";
import BrandLockup from "@/components/navbar/brand-lockup";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

type Props = {
  locale: Locale;
  pathname: string;
  navigation: NavbarItem[];
};

export default function NavbarDesktop({
  locale,
  pathname,
  navigation,
}: Props) {
  const dictionary = getDictionary(locale);

  return (
    <div className="mx-auto hidden min-h-18 w-full max-w-[96rem] items-center gap-3 px-5 py-3 xl:flex 2xl:px-6">
      <BrandLockup detailed locale={locale} />

      <nav className="min-w-0 flex-1 overflow-hidden">
        <div className="flex items-center justify-start gap-0.5 overflow-x-auto rounded-full border border-border/80 bg-background/92 px-2 py-1 shadow-[0_1px_2px_rgba(15,23,42,0.03)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden 2xl:justify-center">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-all 2xl:px-4",
                  isActive
                    ? "bg-secondary text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2.5">
        <LanguageSwitch locale={locale} pathname={pathname} />
        <div className="min-w-0 w-[min(22rem,24vw)] max-w-[24rem] 2xl:w-[24rem]">
          <SearchChrome
            href={localizeHref(locale, "/search")}
            locale={locale}
            placeholder={dictionary.nav.searchPlaceholder}
            compact={false}
          />
        </div>
      </div>
    </div>
  );
}
