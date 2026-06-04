import { asc, desc, eq, sql } from "drizzle-orm";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import {
  cities,
  universities,
  university_classification_relations,
  university_classifications,
  university_quick_facts,
  university_rankings,
} from "@/lib/db/schema";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { getUniversityAdmissionSummary } from "@/lib/universities/get-university-admission-summary";
import { buildUniversityAboutSection } from "@/lib/universities/university-detail-content";
import type {
  UniversityDetailHeroData,
  UniversityDetailPageData,
} from "@/lib/universities/university-detail.types";
import { toUniversityRankingView } from "@/lib/university-rankings";

export async function getUniversityDetailPageData(
  slug: string,
  locale: Locale = defaultLocale,
): Promise<UniversityDetailPageData> {
  const universityRows = await db
    .select({
      id: universities.id,
      slug: universities.slug,
      englishName: universities.name_en,
      chineseName: universities.name_zh,
      mottoEn: universities.motto_en,
      mottoZh: universities.motto_zh,
      summaryEn: universities.summary_en,
      summaryZh: universities.summary_zh,
      strengthsEn: universities.academic_strengths_en,
      strengthsZh: universities.academic_strengths_zh,
      internationalStudentLifeEn: universities.international_student_life_en,
      internationalStudentLifeZh: universities.international_student_life_zh,
      establishedYear: universities.established_year,
      studentCount: university_quick_facts.students_total,
      internationalStudentCount: university_quick_facts.international_students,
      website: universities.website,
      city: locale === "zh" ? cities.name_zh : cities.name_en,
    })
    .from(universities)
    .innerJoin(cities, eq(universities.city_id, cities.id))
    .leftJoin(
      university_quick_facts,
      eq(universities.id, university_quick_facts.university_id),
    )
    .where(eq(universities.slug, slug))
    .limit(1);

  const databaseUniversity = universityRows[0];

  if (!databaseUniversity) {
    notFound();
  }

  const classificationRows = await db
    .select({
      name:
        locale === "zh"
          ? university_classifications.name_zh
          : university_classifications.name_en,
    })
    .from(university_classification_relations)
    .innerJoin(
      university_classifications,
      eq(
        university_classification_relations.classification_id,
        university_classifications.id,
      ),
    )
    .where(
      eq(
        university_classification_relations.university_id,
        databaseUniversity.id,
      ),
    )
    .orderBy(asc(university_classifications.display_order));

  const rankings = await db
    .select({
      universityId: university_rankings.university_id,
      system: university_rankings.system,
      year: university_rankings.year,
      rankFrom: university_rankings.rank_from,
      rankTo: university_rankings.rank_to,
      rankText: university_rankings.rank_text,
      sourceUrl: sql<string | null>`null`,
    })
    .from(university_rankings)
    .where(eq(university_rankings.university_id, databaseUniversity.id))
    .orderBy(
      sql`${university_rankings.rank_from} asc nulls last`,
      desc(university_rankings.year),
      asc(university_rankings.system),
    );

  const classifications = classificationRows.map((row) => row.name);
  const strengths =
    locale === "zh"
      ? databaseUniversity.strengthsZh
      : databaseUniversity.strengthsEn;
  const summary =
    locale === "zh"
      ? databaseUniversity.summaryZh
      : databaseUniversity.summaryEn;
  const internationalStudentLife =
    locale === "zh"
      ? databaseUniversity.internationalStudentLifeZh
      : databaseUniversity.internationalStudentLifeEn;
  const heroSummary =
    summary ??
    (locale === "zh"
      ? `${databaseUniversity.chineseName} 的简介内容待补充。`
      : `Overview content for ${databaseUniversity.englishName} will be added soon.`);

  const hero: UniversityDetailHeroData = {
    id: databaseUniversity.id,
    slug: databaseUniversity.slug,
    englishName: databaseUniversity.englishName,
    chineseName: databaseUniversity.chineseName,
    mottoZh: databaseUniversity.mottoZh,
    mottoEn: databaseUniversity.mottoEn,
    city: databaseUniversity.city,
    establishedYear: databaseUniversity.establishedYear,
    studentCount: databaseUniversity.studentCount,
    internationalStudentCount: databaseUniversity.internationalStudentCount,
    website: databaseUniversity.website,
    summary: heroSummary,
    strengths: strengths ?? [],
    rankings: rankings.map(toUniversityRankingView),
    classifications,
  };

  return {
    hero,
    about: buildUniversityAboutSection({
      locale,
      title:
        locale === "zh"
          ? `关于${databaseUniversity.chineseName}`
          : `About ${databaseUniversity.englishName}`,
      displayName:
        locale === "zh"
          ? databaseUniversity.chineseName
          : databaseUniversity.englishName,
      city: databaseUniversity.city,
      summary: heroSummary,
      internationalStudentLife,
      strengths: hero.strengths,
      classifications,
      internationalStudentCount: databaseUniversity.internationalStudentCount,
    }),
    admissionSummary: await getUniversityAdmissionSummary(slug, locale),
  };
}
