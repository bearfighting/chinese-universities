"use client";

import NavbarDesktop from "@/components/navbar/navbar-desktop";
import NavbarMobile from "@/components/navbar/navbar-mobile";
import { getNavbarItems } from "@/components/navbar/nav-items";
import { getLocaleFromPathname } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const dictionary = getDictionary(locale);
  const navigation = getNavbarItems(locale, dictionary);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/82 backdrop-blur-xl">
      <NavbarDesktop
        locale={locale}
        pathname={pathname}
        navigation={navigation}
      />
      <NavbarMobile
        locale={locale}
        pathname={pathname}
        navigation={navigation}
      />
    </header>
  );
}
