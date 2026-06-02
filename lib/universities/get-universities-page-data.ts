import { asc, eq, inArray, sql } from "drizzle-orm";

import type { UniversityClassificationGroup } from "@/components/university/universities-list-section";
import type { UniversityListItem } from "@/components/university/university-list-card";
import { db } from "@/lib/db";
import {
  cities,
  universities,
  university_classification_relations,
  university_classifications,
  university_rankings,
} from "@/lib/db/schema";
import type { Locale } from "@/lib/i18n/config";
import {
  compareByPrimaryRanking,
  groupRankingsByUniversity,
  pickPrimaryRanking,
  toUniversityRankingView,
  type RankingRecord,
} from "@/lib/university-rankings";

type RankedUniversityListItem = UniversityListItem & {
  primaryRankingRecord?: RankingRecord;
};

export async function getUniversitiesPageData(
  locale: Locale,
): Promise<UniversityClassificationGroup[]> {
  const classificationRows = await db
    .select({
      id: university_classifications.id,
      code: university_classifications.slug,
      name:
        locale === "zh"
          ? university_classifications.name_zh
          : university_classifications.name_en,
      description:
        locale === "zh"
          ? university_classifications.short_description_zh
          : university_classifications.short_description_en,
      sortOrder: university_classifications.display_order,
    })
    .from(university_classifications)
    .orderBy(
      asc(university_classifications.display_order),
      asc(university_classifications.name_en),
    );

  const universityRows = await db
    .select({
      classificationId: university_classification_relations.classification_id,
      id: universities.id,
      name: universities.name_en,
      chineseName: universities.name_zh,
      city: locale === "zh" ? cities.name_zh : cities.name_en,
      slug: universities.slug,
      website: universities.website,
    })
    .from(university_classification_relations)
    .innerJoin(
      universities,
      eq(university_classification_relations.university_id, universities.id),
    )
    .innerJoin(cities, eq(universities.city_id, cities.id))
    .orderBy(asc(universities.name_en), asc(universities.name_zh));

  const universityIds = Array.from(
    new Set(universityRows.map((university) => university.id)),
  );

  const rankingRows: RankingRecord[] =
    universityIds.length > 0
      ? await db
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
          .where(inArray(university_rankings.university_id, universityIds))
      : [];

  const rankingsByUniversity = groupRankingsByUniversity(rankingRows);

  const universitiesByClassification = new Map<
    number,
    RankedUniversityListItem[]
  >();

  for (const row of universityRows) {
    const primaryRanking = pickPrimaryRanking(
      rankingsByUniversity.get(row.id) ?? [],
    );
    const current =
      universitiesByClassification.get(row.classificationId) ?? [];

    current.push({
      id: row.id,
      chineseName: row.chineseName,
      name: row.name,
      city: row.city,
      slug: row.slug,
      website: row.website,
      primaryRanking: primaryRanking
        ? toUniversityRankingView(primaryRanking)
        : null,
      primaryRankingRecord: primaryRanking,
    });

    universitiesByClassification.set(row.classificationId, current);
  }

  return classificationRows.map((classification) => ({
    code: classification.code,
    name: classification.name,
    fullName: null,
    description: classification.description,
    universities: (universitiesByClassification.get(classification.id) ?? [])
      .sort(compareByPrimaryRanking)
      .map((university) => ({
        id: university.id,
        chineseName: university.chineseName,
        name: university.name,
        city: university.city,
        slug: university.slug,
        website: university.website,
        primaryRanking: university.primaryRanking,
      })),
  }));
}
