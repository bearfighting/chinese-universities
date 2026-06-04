import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { footerDictionary } from "@/lib/i18n/dictionary-modules/footer";
import { homeDictionary } from "@/lib/i18n/dictionary-modules/home";
import { navDictionary } from "@/lib/i18n/dictionary-modules/nav";
import { siteInfoDictionary } from "@/lib/i18n/dictionary-modules/site-info";
import { universitiesDictionary } from "@/lib/i18n/dictionary-modules/universities";
import { universityDetailDictionary } from "@/lib/i18n/dictionary-modules/university-detail";

const dictionaries = {
  en: {
    nav: navDictionary.en,
    footer: footerDictionary.en,
    siteInfo: siteInfoDictionary.en,
    home: homeDictionary.en,
    universities: universitiesDictionary.en,
    universityDetail: universityDetailDictionary.en,
  },
  zh: {
    nav: navDictionary.zh,
    footer: footerDictionary.zh,
    siteInfo: siteInfoDictionary.zh,
    home: homeDictionary.zh,
    universities: universitiesDictionary.zh,
    universityDetail: universityDetailDictionary.zh,
  },
} as const;

export type AppDictionary = (typeof dictionaries)[typeof defaultLocale];

export function getDictionary(locale: Locale): AppDictionary {
  return dictionaries[locale];
}
