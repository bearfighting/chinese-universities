import { asc, desc, eq, sql } from "drizzle-orm";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import {
  cities,
  regions,
  universities,
  university_classification_relations,
  university_classifications,
  university_rankings,
} from "@/lib/db/schema";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import {
  toUniversityRankingView,
  type UniversityRankingView,
} from "@/lib/university-rankings";

export type UniversityDetailHeroData = {
  id: string;
  slug: string;
  englishName: string;
  chineseName: string;
  mottoZh: string | null;
  mottoEn: string | null;
  city: string;
  region: string;
  establishedYear: number | null;
  website: string | null;
  tuitionRange: string | null;
  summary: string;
  rankings: UniversityRankingView[];
  classifications: string[];
};

export type UniversityDetailPageData = {
  hero: UniversityDetailHeroData;
};

function buildHeroSummary({
  englishName,
  chineseName,
  city,
  region,
  classificationNames,
  locale,
}: {
  englishName: string;
  chineseName: string;
  city: string;
  region: string;
  classificationNames: string[];
  locale: Locale;
}) {
  const displayName = locale === "zh" ? chineseName : englishName;
  const classifications =
    classificationNames.length > 0
      ? classificationNames.join(", ")
      : locale === "zh"
        ? "当前大学分类"
        : "the current university classifications";

  if (locale === "zh") {
    return `${displayName} 位于 ${region}${city}，数据库已收录其基础信息、排名和分类标签，目前属于 ${classifications}。`;
  }

  return `${displayName} is listed in the database with core profile, ranking, and classification data. It is located in ${city}, ${region}, and belongs to ${classifications}.`;
}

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
      establishedYear: universities.established_year,
      website: universities.website,
      city: locale === "zh" ? cities.name_zh : cities.name_en,
      region: locale === "zh" ? regions.name_zh : regions.name_en,
    })
    .from(universities)
    .innerJoin(cities, eq(universities.city_id, cities.id))
    .innerJoin(regions, eq(cities.region_id, regions.id))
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

  return {
    hero: {
      id: databaseUniversity.id,
      slug: databaseUniversity.slug,
      englishName: databaseUniversity.englishName,
      chineseName: databaseUniversity.chineseName,
      mottoZh: databaseUniversity.mottoZh,
      mottoEn: databaseUniversity.mottoEn,
      city: databaseUniversity.city,
      region: databaseUniversity.region,
      establishedYear: databaseUniversity.establishedYear,
      website: databaseUniversity.website,
      tuitionRange: null,
      summary: buildHeroSummary({
        englishName: databaseUniversity.englishName,
        chineseName: databaseUniversity.chineseName,
        city: databaseUniversity.city,
        region: databaseUniversity.region,
        classificationNames: classifications,
        locale,
      }),
      rankings: rankings.map(toUniversityRankingView),
      classifications,
    },
  };
}
