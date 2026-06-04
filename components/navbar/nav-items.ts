import { localizeHref, type Locale } from "@/lib/i18n/config";
import type { AppDictionary } from "@/lib/i18n/dictionaries";

export type NavbarItem = {
  href: string;
  label: string;
};

export function getNavbarItems(
  locale: Locale,
  dictionary: AppDictionary,
): NavbarItem[] {
  return [
    {
      href: localizeHref(locale, "/universities"),
      label: dictionary.nav.links.universities,
    },
    {
      href: localizeHref(locale, "/rankings"),
      label: dictionary.nav.links.rankings,
    },
    {
      href: localizeHref(locale, "/locations"),
      label: dictionary.nav.links.locations,
    },
    {
      href: localizeHref(locale, "/majors"),
      label: dictionary.nav.links.majors,
    },
    {
      href: localizeHref(locale, "/scholarships"),
      label: dictionary.nav.links.scholarships,
    },
    {
      href: localizeHref(locale, "/guides"),
      label: dictionary.nav.links.guides,
    },
    {
      href: localizeHref(locale, "/blog"),
      label: dictionary.nav.links.blog,
    },
  ];
}
