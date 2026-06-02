import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import type { AppDictionary } from "@/lib/i18n/dictionaries";

type Props = {
  dictionary: AppDictionary;
  locale: Locale;
};

export default function HomeHeroSection({
  dictionary,
  locale,
}: Props) {
  const quickLinks = [
    {
      href: localizeHref(locale, "/universities"),
      label: dictionary.home.browseUniversities,
      description: dictionary.home.allUniversitiesDescription,
    },
    {
      href: "#classification-groups",
      label: dictionary.home.exploreC9,
      description: dictionary.home.c9Description,
    },
    {
      href: "#classification-groups",
      label: dictionary.home.project985,
      description: dictionary.home.project985Description,
    },
    {
      href: "#city-guides",
      label: dictionary.home.citiesTitle,
      description: dictionary.home.citiesDescription,
    },
  ];

  return (
    <section className="relative overflow-hidden border-b bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.94)_48%,rgba(120,53,15,0.88))] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(251,191,36,0.16),transparent_24%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(15,23,42,0.92),rgba(15,23,42,0.72)_46%,rgba(51,65,85,0.68)_68%,rgba(120,53,15,0.74))]" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-16 sm:px-10 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:px-12 lg:py-20">
        <div className="max-w-3xl space-y-6">
          <Badge
            variant="secondary"
            className="w-fit rounded-full border-white/10 bg-white/10 px-3 py-1 text-white"
          >
            {dictionary.home.badge}
          </Badge>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {dictionary.home.title}
            </h1>
            <p className="max-w-2xl text-base leading-7 text-white/78 sm:text-lg">
              {dictionary.home.description}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="bg-white text-slate-900 hover:bg-white/85"
            >
              <Link href={localizeHref(locale, "/universities")}>
                {dictionary.home.browseUniversities}
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/18 bg-white/6 text-white hover:bg-white/12"
            >
              <Link href="#classification-groups">
                {dictionary.home.exploreC9}
              </Link>
            </Button>
          </div>
        </div>

        <div className="w-full max-w-md rounded-2xl border border-white/12 bg-white/8 p-3 text-white shadow-[0_20px_60px_-32px_rgba(0,0,0,0.65)] backdrop-blur-sm lg:mt-2">
          <p className="px-3 py-2 text-xs font-medium uppercase tracking-[0.22em] text-white/58">
            {dictionary.home.startHere}
          </p>
          <div className="grid gap-1">
            {quickLinks.map((item) => (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                className="group rounded-xl px-3 py-3 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/30"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-white">
                    {item.label}
                  </span>
                  <span className="text-lg leading-none text-white/45 transition-transform group-hover:translate-x-0.5 group-hover:text-white/80">
                    &rarr;
                  </span>
                </span>
                <span className="mt-1 block text-sm leading-5 text-white/66">
                  {item.description}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
