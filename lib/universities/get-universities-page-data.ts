import type { UniversityClassificationGroup } from "@/components/university/universities-list-section";
import type { UniversityListItem } from "@/components/university/university-list-card";
import { attachPrimaryRankings, sortEntitiesByPrimaryRanking } from "@/lib/data/university-rankings/mappers";
import { fetchUniversityRankingsByUniversityIds } from "@/lib/data/university-rankings/queries";
import {
  fetchAllUniversityClassifications,
  fetchUniversitiesByClassification,
} from "@/lib/data/universities/queries";
import type { Locale } from "@/lib/i18n/config";

export async function getUniversitiesPageData(
  locale: Locale,
): Promise<UniversityClassificationGroup[]> {
  const classificationRows = await fetchAllUniversityClassifications(locale);
  const universityRows = await fetchUniversitiesByClassification(locale);

  const universityIds = Array.from(
    new Set(universityRows.map((university) => university.id)),
  );

  const rankingRows = await fetchUniversityRankingsByUniversityIds(universityIds);
  const rankedUniversities = attachPrimaryRankings(universityRows, rankingRows);
  const universitiesByClassification = new Map<number, UniversityListItem[]>();

  for (const row of rankedUniversities) {
    const current =
      universitiesByClassification.get(row.classificationId) ?? [];

    current.push({
      id: row.id,
      chineseName: row.chineseName,
      name: row.name,
      city: row.city,
      slug: row.slug,
      website: row.website,
      primaryRanking: row.primaryRanking,
    });

    universitiesByClassification.set(row.classificationId, current);
  }

  return classificationRows.map((classification) => ({
    code: classification.code,
    name: classification.name,
    fullName: null,
    description: classification.description,
    universities: sortEntitiesByPrimaryRanking(
      (universitiesByClassification.get(classification.id) ?? []).map(
        (university) => ({
          ...university,
          primaryRanking: university.primaryRanking ?? null,
          primaryRankingRecord: rankedUniversities.find(
            (row) => row.id === university.id,
          )?.primaryRankingRecord,
        }),
      ),
    )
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
