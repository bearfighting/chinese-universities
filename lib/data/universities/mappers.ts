import { mapUniversityRankingViews } from "@/lib/data/university-rankings/mappers";
import type { Locale } from "@/lib/i18n/config";
import { buildUniversityAboutSection } from "@/lib/universities/university-detail-content";
import type {
  UniversityDetailHeroData,
  UniversityDetailPageData,
} from "@/lib/universities/university-detail.types";
import type { UniversityAdmissionSummary } from "@/lib/universities/university-admission-summary.types";
import type { RankingRecord } from "@/lib/university-rankings";

type UniversityDetailBaseRecord = {
  id: string;
  slug: string;
  englishName: string;
  chineseName: string;
  mottoEn: string | null;
  mottoZh: string | null;
  summaryEn: string | null;
  summaryZh: string | null;
  strengthsEn: string[] | null;
  strengthsZh: string[] | null;
  internationalStudentLifeEn: string | null;
  internationalStudentLifeZh: string | null;
  establishedYear: number | null;
  studentCount: number | null;
  internationalStudentCount: number | null;
  website: string | null;
  city: string;
};

export function mapUniversityDetailHeroData(params: {
  locale: Locale;
  university: UniversityDetailBaseRecord;
  classifications: string[];
  rankings: RankingRecord[];
}) {
  const { locale, university, classifications, rankings } = params;
  const strengths =
    locale === "zh" ? university.strengthsZh : university.strengthsEn;

  return {
    hero: {
      id: university.id,
      slug: university.slug,
      englishName: university.englishName,
      chineseName: university.chineseName,
      mottoZh: university.mottoZh,
      mottoEn: university.mottoEn,
      city: university.city,
      establishedYear: university.establishedYear,
      studentCount: university.studentCount,
      internationalStudentCount: university.internationalStudentCount,
      website: university.website,
      summary: getUniversityDetailSummary(university, locale),
      strengths: strengths ?? [],
      rankings: mapUniversityRankingViews(rankings),
      classifications,
    } satisfies UniversityDetailHeroData,
    internationalStudentLife:
      locale === "zh"
        ? university.internationalStudentLifeZh
        : university.internationalStudentLifeEn,
  };
}

export function mapUniversityDetailPageData(params: {
  locale: Locale;
  university: UniversityDetailBaseRecord;
  classifications: string[];
  rankings: RankingRecord[];
  admissionSummary: UniversityAdmissionSummary;
}): UniversityDetailPageData {
  const { locale, university, classifications, rankings, admissionSummary } =
    params;
  const { hero, internationalStudentLife } = mapUniversityDetailHeroData({
    locale,
    university,
    classifications,
    rankings,
  });

  return {
    hero,
    about: buildUniversityAboutSection({
      locale,
      title:
        locale === "zh"
          ? `关于${university.chineseName}`
          : `About ${university.englishName}`,
      displayName:
        locale === "zh" ? university.chineseName : university.englishName,
      city: university.city,
      summary: hero.summary,
      internationalStudentLife,
      strengths: hero.strengths,
      classifications,
      internationalStudentCount: university.internationalStudentCount,
    }),
    admissionSummary,
  };
}

export function getUniversityDetailSummary(
  university: Pick<
    UniversityDetailBaseRecord,
    "summaryEn" | "summaryZh" | "englishName" | "chineseName"
  >,
  locale: Locale,
) {
  const summary = locale === "zh" ? university.summaryZh : university.summaryEn;

  return (
    summary ??
    (locale === "zh"
      ? `${university.chineseName} 的简介内容待补充。`
      : `Overview content for ${university.englishName} will be added soon.`)
  );
}
