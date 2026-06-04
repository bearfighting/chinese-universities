import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import UniversityDetailFactCard from "@/components/university/detail/university-detail-fact-card";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  getStrengthHighlightTags,
} from "@/lib/universities/university-detail-content";
import type { UniversityDetailHeroData } from "@/lib/universities/university-detail.types";

const universityHeroImages: Record<string, string> = {
  "peking-university": "/university-views/peking-university.jpg",
  "tsinghua-university": "/university-views/tsinghua-university.png",
  "fudan-university": "/university-views/fudan-university.jpg",
  "shanghai-jiao-tong-university":
    "/university-views/shanghai-jiao-tong-university.jpeg",
  "zhejiang-university": "/university-views/zhejiang-university.jpg",
  "university-science-technology-china":
    "/university-views/university-science-technology-china.jpg",
  "nanjing-university": "/university-views/nanjing-university.jpg",
  "harbin-institute-of-technology":
    "/university-views/harbin-institute-of-technology.webp",
  "xian-jiaotong-university": "/university-views/xian-jiaotong-university.webp",
};

function getUniversityLogoPath(slug: string) {
  return `/${slug}.png`;
}

function getUniversityHeroImagePath(slug: string) {
  return universityHeroImages[slug] ?? null;
}

type Props = {
  data: UniversityDetailHeroData;
  locale: Locale;
};

export default function UniversityDetailHero({ data, locale }: Props) {
  const copy = getDictionary(locale).universityDetail.hero;
  const heroImagePath = getUniversityHeroImagePath(data.slug);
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
  const rankingRows = data.rankings.slice(0, 2);
  const admissionsTitle = locale === "zh" ? "申请指南" : "Admission guide";
  const admissionsButtons =
    locale === "zh"
      ? ["本科招生", "硕士招生", "博士招生"]
      : ["Undergraduate", "Master's", "Doctoral"];
  const resourceTitle = locale === "zh" ? "学生资源" : "Student Resources";
  const resourceButtons = locale === "zh" ? ["奖学金", "官网"] : ["Scholarships", "Website"];
  const strengthsTitle = locale === "zh" ? "学术优势" : "Academic Strengths";

  return (
    <section className="relative overflow-hidden border-b border-stone-200/80 bg-[linear-gradient(180deg,#fcfaf5_0%,#f6efe4_48%,#eef4f2_100%)] text-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(234,179,8,0.16),transparent_30%),radial-gradient(circle_at_82%_18%,rgba(14,165,233,0.14),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(15,118,110,0.12),transparent_28%)]" />
      <div className="absolute left-[-8%] top-12 h-56 w-56 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="absolute right-[-6%] top-24 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
      <div className="absolute bottom-[-5rem] left-1/3 h-48 w-48 rounded-full bg-teal-200/25 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-14 sm:px-10 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.92fr)] lg:items-start">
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
                  <TooltipTrigger asChild>
                    <button
                      className="block max-w-2xl cursor-help text-left"
                      type="button"
                    >
                      <p className="line-clamp-2 text-base leading-7 text-slate-700">
                        {data.summary}
                      </p>
                    </button>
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
              <UniversityDetailFactCard label={copy.city} value={data.city} />
              <UniversityDetailFactCard
                label={copy.founded}
                value={establishedYear}
              />
              <UniversityDetailFactCard
                label={copy.students}
                value={studentCount}
              />
              <UniversityDetailFactCard
                label={copy.internationalStudents}
                value={internationalStudentCount}
              />
            </div>
          </div>

          <div className="w-full space-y-4 lg:max-w-xl">
            <div className="overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white/70 shadow-[0_24px_70px_-30px_rgba(71,85,105,0.45)] backdrop-blur-sm">
              {heroImagePath ? (
                <div className="relative h-72">
                  <Image
                    src={heroImagePath}
                    alt={`${data.englishName} campus view`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 28rem"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(15,23,42,0.1)_58%,rgba(15,23,42,0.5))]" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                    <div>
                      <p className="text-sm font-medium text-white/76">
                        {copy.campusView}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-white">
                        {data.city}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-72 items-center justify-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.18),transparent_58%),linear-gradient(135deg,rgba(255,255,255,0.75),rgba(241,245,249,0.92))] p-6">
                  <Image
                    src={getUniversityLogoPath(data.slug)}
                    alt={`${data.englishName} logo`}
                    width={240}
                    height={120}
                    className="h-20 w-auto object-contain opacity-95"
                  />
                </div>
              )}
            </div>

            <Card className="border-stone-200/80 bg-white/75 text-slate-900 shadow-[0_22px_60px_-34px_rgba(71,85,105,0.45)] backdrop-blur-sm">
              <CardHeader className="gap-2 pb-3">
                <CardTitle className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {copy.rankingSnapshot}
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
                    {resourceTitle}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {resourceButtons.map((label) => (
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
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

function formatCount(value: number | null, locale: Locale) {
  if (value === null) {
    return locale === "zh" ? "待补充" : "To be added";
  }

  return `${new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US").format(value)}+`;
}

function formatClassificationTag(tag: string, locale: Locale) {
  const normalized = tag.toLowerCase();

  if (normalized === "c9 league") {
    return "C9";
  }

  if (normalized === "project 985") {
    return "985";
  }

  if (normalized === "project 211") {
    return "211";
  }

  if (normalized === "double first-class initiative") {
    return locale === "zh" ? "双一流" : "Double First-Class";
  }

  return tag;
}

function formatMotto(motto: string, locale: Locale) {
  if (locale === "zh") {
    return motto.replace(/[、，,]\s*/g, " · ");
  }

  return motto.replace(/;\s*/g, " · ");
}
