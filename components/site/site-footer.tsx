"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  getLocaleFromPathname,
  localizeHref,
} from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export default function SiteFooter() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const dictionary = getDictionary(locale);
  const copy = dictionary.footer;

  return (
    <footer className="border-t border-stone-200/80 bg-[linear-gradient(180deg,rgba(250,248,243,0.98),rgba(255,255,255,1))]">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-14 sm:px-10 lg:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,0.8fr))] lg:px-12">
        <div className="max-w-md space-y-4">
          <Link
            href={localizeHref(locale, "/")}
            className="inline-flex text-lg font-semibold tracking-tight text-slate-900"
          >
            Chinese Universities
          </Link>
          <div className="space-y-3 text-sm leading-7 text-slate-600">
            <p>{copy.brandDescription}</p>
            <p>{copy.brandDescriptionSecondary}</p>
          </div>
        </div>

        <FooterSection
          title={copy.resources}
          links={[
            { href: "/universities", label: copy.universities },
            { href: "/guides", label: copy.admissions },
            { href: "/scholarships", label: copy.scholarships },
            { href: "/guides", label: copy.visaInformation },
          ]}
          locale={locale}
        />

        <FooterSection
          title={copy.information}
          links={[
            { href: "/about/data-sources", label: copy.dataSources },
            { href: "/disclaimer", label: copy.disclaimer },
            { href: "/privacy", label: copy.privacyPolicy },
          ]}
          locale={locale}
        />

        <FooterSection
          title={copy.contact}
          links={[{ href: "/contact", label: copy.contactUs }]}
          locale={locale}
        />
      </div>

      <div className="border-t border-stone-200/80">
        <div className="mx-auto w-full max-w-6xl px-6 py-5 text-sm text-slate-500 sm:px-10 lg:px-12">
          {copy.copyright}
        </div>
      </div>
    </footer>
  );
}

function FooterSection({
  title,
  links,
  locale,
}: {
  title: string;
  links: Array<{ href: string; label: string }>;
  locale: "en" | "zh";
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
        {title}
      </h2>
      <ul className="space-y-3 text-sm text-slate-700">
        {links.map((link, index) => (
          <li key={`${title}-${link.label}-${index}`}>
            <Link
              href={localizeHref(locale, link.href)}
              className="transition-colors hover:text-slate-950"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
