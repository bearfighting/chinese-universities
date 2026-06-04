import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n/config";
import { localizeHref } from "@/lib/i18n/config";
import type { AppDictionary } from "@/lib/i18n/dictionaries";

type Props = {
  locale: Locale;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  backHomeLabel: AppDictionary["siteInfo"]["backHome"];
};

export default function StaticInfoPage({
  locale,
  eyebrow,
  title,
  paragraphs,
  backHomeLabel,
}: Props) {
  return (
    <main className="flex-1 bg-background">
      <section className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
        <div className="max-w-3xl space-y-5">
          <Badge variant="secondary" className="w-fit rounded-full px-3 py-1">
            {eyebrow}
          </Badge>
          <div className="space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {title}
            </h1>
          </div>
        </div>

        <div className="rounded-[2rem] border border-stone-200/80 bg-white/88 px-6 py-6 shadow-[0_20px_50px_-32px_rgba(71,85,105,0.24)] sm:px-8 sm:py-8">
          <div className="space-y-5 text-base leading-8 text-slate-700">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="flex">
          <Button asChild variant="outline" className="rounded-full">
            <Link href={localizeHref(locale, "/")}>{backHomeLabel}</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
