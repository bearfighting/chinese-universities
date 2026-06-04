import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import UniversityDetailFactCard from "@/components/university/detail/university-detail-fact-card";
import {
  formatClassificationTag,
  formatCount,
  formatMotto,
  getUniversityLogoPath,
} from "@/components/university/detail/university-detail-hero.utils";
import type { Locale } from "@/lib/i18n/config";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import {
  getStrengthHighlightTags,
} from "@/lib/universities/university-detail-content";
import type { UniversityDetailHeroData } from "@/lib/universities/university-detail.types";

type Props = {
  data: UniversityDetailHeroData;
  locale: Locale;
  dictionary: AppDictionary["universityDetail"]["hero"];
};

export default function UniversityDetailHeroMain({
  data,
  locale,
  dictionary,
}: Props) {
  const motto = locale === "zh" ? data.mottoZh : data.mottoEn;
  const displayName = locale === "zh" ? data.chineseName : data.englishName;
  const establishedYear = data.establishedYear
    ? String(data.establishedYear)
    : locale === "zh"
      ? "待补充"
      : "To be added";
  const studentCount = formatCount(data.studentCount, locale);
  const internationalStudentCount = formatCount(
    data.internationalStudentCount,
    locale,
  );
  const strengthTags = getStrengthHighlightTags(data.strengths, locale).slice(
    0,
    4,
  );
  const classificationTags = data.classifications.map((tag) =>
    formatClassificationTag(tag, locale),
  );
  const strengthsTitle = locale === "zh" ? "学术优势" : "Academic Strengths";

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <div className="flex size-18 shrink-0 items-center justify-center rounded-3xl border border-stone-200/80 bg-white/90 p-3 shadow-lg shadow-stone-400/10 backdrop-blur-sm">
          <Image
            src={getUniversityLogoPath(data.slug)}
            alt={`${data.englishName} logo`}
            width={96}
            height={96}
            className="h-12 w-auto object-contain"
          />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold tracking-tight text-balance text-slate-950 sm:text-5xl">
            {displayName}
          </h1>
          {motto ? (
            <p
              className={
                locale === "zh"
                  ? "text-sm font-medium tracking-[0.08em] text-slate-700"
                  : "text-sm italic text-slate-600"
              }
            >
              {formatMotto(motto, locale)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {classificationTags.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            className="rounded-full border border-amber-200/80 bg-white/80 px-3 py-1 text-slate-700 shadow-sm shadow-amber-100/40"
          >
            {tag}
          </Badge>
        ))}
      </div>

      <div className="space-y-4">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="block max-w-2xl cursor-help text-left">
              <span className="line-clamp-2 block text-base leading-7 text-slate-700">
                {data.summary}
              </span>
            </TooltipTrigger>
            <TooltipContent className="max-w-2xl text-left">
              {data.summary}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {strengthTags.length > 0 ? (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
              {strengthsTitle}
            </h2>
            <div className="flex flex-wrap gap-2">
              {strengthTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-teal-200/80 bg-teal-50/80 px-3 py-1 text-sm font-medium text-teal-900"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="h-px w-full bg-[linear-gradient(90deg,rgba(148,163,184,0.22),rgba(148,163,184,0.65),rgba(148,163,184,0.22))]" />

      <div className="grid gap-3 sm:grid-cols-2">
        <UniversityDetailFactCard label={dictionary.city} value={data.city} />
        <UniversityDetailFactCard
          label={dictionary.founded}
          value={establishedYear}
        />
        <UniversityDetailFactCard
          label={dictionary.students}
          value={studentCount}
        />
        <UniversityDetailFactCard
          label={dictionary.internationalStudents}
          value={internationalStudentCount}
        />
      </div>
    </div>
  );
}
