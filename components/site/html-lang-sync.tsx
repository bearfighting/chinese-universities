"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

import { getLocaleFromPathname } from "@/lib/i18n/config";
import { restoreLocaleScrollPosition } from "@/lib/i18n/locale-scroll";

export default function HtmlLangSync() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    document.documentElement.lang = getLocaleFromPathname(pathname);
    restoreLocaleScrollPosition();
  }, [pathname]);

  return null;
}
