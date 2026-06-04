import Link from "next/link";

import BrandLockup from "@/components/navbar/brand-lockup";
import type { NavbarItem } from "@/components/navbar/nav-items";
import SearchChrome from "@/components/navbar/search-chrome";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  localizeHref,
  replacePathLocale,
  type Locale,
} from "@/lib/i18n/config";
import { storeLocaleScrollPosition } from "@/lib/i18n/locale-scroll";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

type Props = {
  locale: Locale;
  pathname: string;
  navigation: NavbarItem[];
};

export default function NavbarMobile({ locale, pathname, navigation }: Props) {
  const dictionary = getDictionary(locale);

  return (
    <div className="mx-auto flex min-h-18 w-full max-w-[96rem] items-center justify-between gap-3 px-4 py-3 xl:hidden">
      <BrandLockup locale={locale} />

      <div className="min-w-0 flex-1 md:max-w-[min(42rem,calc(100%-4.5rem))]">
        <SearchChrome
          href={localizeHref(locale, "/search")}
          locale={locale}
          placeholder={dictionary.nav.searchPlaceholder}
          compact
        />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="size-11 shrink-0 rounded-full border-border/80 bg-background/92 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            aria-label={dictionary.nav.openNavigationMenu}
          >
            <span className="text-lg leading-none">☰</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>{dictionary.nav.navigate}</DropdownMenuLabel>
          {navigation.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <DropdownMenuItem key={item.href} asChild>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl",
                    isActive ? "bg-muted text-foreground" : "text-foreground",
                  )}
                >
                  <span>{item.label}</span>
                  {isActive ? (
                    <span className="text-xs font-medium text-muted-foreground">
                      {dictionary.nav.current}
                    </span>
                  ) : null}
                </Link>
              </DropdownMenuItem>
            );
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={localizeHref(locale, "/search")} className="rounded-xl">
              {dictionary.nav.searchLabel}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>{dictionary.nav.language}</DropdownMenuLabel>
          <DropdownMenuItem asChild>
            <Link
              href={replacePathLocale(pathname, "en")}
              className="rounded-xl"
              scroll={false}
              onClick={() => {
                if (locale !== "en") {
                  storeLocaleScrollPosition();
                }
              }}
            >
              {dictionary.nav.english}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              href={replacePathLocale(pathname, "zh")}
              className="rounded-xl"
              scroll={false}
              onClick={() => {
                if (locale !== "zh") {
                  storeLocaleScrollPosition();
                }
              }}
            >
              {dictionary.nav.chinese}
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
