import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import UniversityDetailFactCard from "@/components/university/detail/university-detail-fact-card";
import UniversityDetailHeroMedia from "@/components/university/detail/university-detail-hero-media";
import type { Locale } from "@/lib/i18n/config";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import type { UniversityDetailHeroData } from "@/lib/universities/university-detail.types";

type Props = {
  data: UniversityDetailHeroData;
  locale: Locale;
  dictionary: AppDictionary["universityDetail"]["hero"];
};

export default function UniversityDetailHeroSidebar({
  data,
  locale,
  dictionary,
}: Props) {
  const rankingRows = data.rankings.slice(0, 2);
  const admissionsTitle = locale === "zh" ? "申请指南" : "Admission guide";
  const admissionsButtons =
    locale === "zh"
      ? ["本科招生", "硕士招生", "博士招生"]
      : ["Undergraduate", "Master's", "Doctoral"];

  return (
    <div className="w-full space-y-4 lg:max-w-xl">
      <UniversityDetailHeroMedia data={data} dictionary={dictionary} />

      <Card className="border-stone-200/80 bg-white/75 text-slate-900 shadow-[0_22px_60px_-34px_rgba(71,85,105,0.45)] backdrop-blur-sm">
        <CardHeader className="gap-2 pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
            {dictionary.rankingSnapshot}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {rankingRows.map((ranking) => (
              <UniversityDetailFactCard
                key={`${ranking.system}-${ranking.year}`}
                label={`${ranking.system} ${ranking.year}`}
                value={ranking.rank}
                emphasized
              />
            ))}
          </div>

          <div className="h-px w-full bg-[linear-gradient(90deg,rgba(148,163,184,0.16),rgba(148,163,184,0.55),rgba(148,163,184,0.16))]" />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
              {admissionsTitle}
            </h3>
            <div className="flex flex-wrap gap-2">
              {admissionsButtons.map((label) => (
                <Button
                  key={label}
                  disabled
                  variant="outline"
                  className="rounded-full border-stone-300 bg-white text-slate-500 opacity-100"
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="h-px w-full bg-[linear-gradient(90deg,rgba(148,163,184,0.16),rgba(148,163,184,0.55),rgba(148,163,184,0.16))]" />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
              {dictionary.usefulLinks}
            </h3>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-stone-300 bg-white text-slate-700 hover:bg-stone-50"
            >
              <Link href="#useful-links">{dictionary.usefulLinksCta}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
