import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  cities as databaseCities,
  universities,
  university_classifications,
  university_classification_relations,
  university_rankings,
} from "@/lib/db/schema";
import type { Locale } from "@/lib/i18n/config";
import {
  compareByPrimaryRanking,
  groupRankingsByUniversity,
  pickPrimaryRanking,
  toUniversityRankingView,
  type UniversityRankingView,
} from "@/lib/university-rankings";

const trackedClassificationSlugs = [
  "c9",
  "985",
  "211",
  "double-first-class",
] as const;

export type HomeClassificationGroup = {
  code: string;
  name: string;
  fullName: string | null;
  description: string;
  universityCount: number;
};

export type HomeFeaturedUniversity = {
  id: string;
  name: string | null;
  chineseName: string;
  city: string | null;
  slug: string | null;
  website: string | null;
  primaryRanking: UniversityRankingView | null;
};

export type HomeCity = {
  cityEn: string;
  cityZh: string | null;
  universityCount: number;
  featuredSchoolNames: string[];
};

export type HomePageData = {
  classificationGroups: HomeClassificationGroup[];
  featuredUniversities: HomeFeaturedUniversity[];
  cities: HomeCity[];
};

export async function getHomePageData(locale: Locale): Promise<HomePageData> {
  const classificationGroups = await db
    .select({
      code: university_classifications.slug,
      name:
        locale === "zh"
          ? university_classifications.name_zh
          : university_classifications.name_en,
      fullName: sql<string | null>`null`,
      description:
        locale === "zh"
          ? university_classifications.short_description_zh
          : university_classifications.short_description_en,
      universityCount:
        sql<number>`count(distinct ${university_classification_relations.university_id})`.mapWith(
          Number,
        ),
      sortOrder: university_classifications.display_order,
    })
    .from(university_classifications)
    .leftJoin(
      university_classification_relations,
      eq(
        university_classifications.id,
        university_classification_relations.classification_id,
      ),
    )
    .where(inArray(university_classifications.slug, trackedClassificationSlugs))
    .groupBy(
      university_classifications.slug,
      university_classifications.name_en,
      university_classifications.name_zh,
      university_classifications.short_description_en,
      university_classifications.short_description_zh,
      university_classifications.display_order,
    )
    .orderBy(asc(university_classifications.display_order))
    .then((rows) =>
      rows.map((group) => ({
        code: group.code,
        name: group.name,
        fullName: group.fullName,
        description: group.description,
        universityCount: group.universityCount,
      })),
    );

  const featuredRows = await db
    .select({
      id: universities.id,
      name: universities.name_en,
      chineseName: universities.name_zh,
      city:
        locale === "zh" ? databaseCities.name_zh : databaseCities.name_en,
      slug: universities.slug,
      website: universities.website,
    })
    .from(universities)
    .innerJoin(
      databaseCities,
      eq(universities.city_id, databaseCities.id),
    )
    .innerJoin(
      university_classification_relations,
      eq(universities.id, university_classification_relations.university_id),
    )
    .innerJoin(
      university_classifications,
      and(
        eq(
          university_classifications.id,
          university_classification_relations.classification_id,
        ),
        eq(university_classifications.slug, "c9"),
      ),
    )
    .orderBy(asc(universities.name_en), asc(universities.name_zh));

  const featuredUniversityIds = featuredRows.map((row) => row.id);

  const featuredRankings =
    featuredUniversityIds.length > 0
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
          .where(inArray(university_rankings.university_id, featuredUniversityIds))
      : [];

  const rankingsByUniversity = groupRankingsByUniversity(featuredRankings);

  const featuredUniversities = featuredRows
    .map((row) => {
      const primaryRanking = pickPrimaryRanking(
        rankingsByUniversity.get(row.id) ?? [],
      );

      return {
        id: row.id,
        name: row.name,
        chineseName: row.chineseName,
        city: row.city,
        slug: row.slug,
        website: row.website,
        primaryRanking: primaryRanking
          ? toUniversityRankingView(primaryRanking)
          : null,
        primaryRankingRecord: primaryRanking,
      };
    })
    .sort(compareByPrimaryRanking)
    .slice(0, 3)
    .map((university) => ({
      id: university.id,
      name: university.name,
      chineseName: university.chineseName,
      city: university.city,
      slug: university.slug,
      website: university.website,
      primaryRanking: university.primaryRanking,
    }));

  const cityRows = await db
    .select({
      cityId: databaseCities.id,
      cityEn: databaseCities.name_en,
      cityZh: databaseCities.name_zh,
      universityCount: sql<number>`count(*)`.mapWith(Number),
    })
    .from(universities)
    .innerJoin(databaseCities, eq(universities.city_id, databaseCities.id))
    .groupBy(databaseCities.id, databaseCities.name_en, databaseCities.name_zh)
    .orderBy(desc(sql`count(*)`), asc(databaseCities.name_en))
    .limit(6);

  const citySchoolRows =
    cityRows.length > 0
      ? await db
          .select({
            cityEn: databaseCities.name_en,
            name: universities.name_en,
            chineseName: universities.name_zh,
          })
          .from(universities)
          .innerJoin(databaseCities, eq(universities.city_id, databaseCities.id))
          .where(
            inArray(
              databaseCities.id,
              cityRows.map((row) => row.cityId),
            ),
          )
          .orderBy(asc(databaseCities.name_en), asc(universities.name_en))
      : [];

  const schoolsByCity = new Map<
    string,
    { name: string | null; chineseName: string }[]
  >();

  for (const school of citySchoolRows) {
    const current = schoolsByCity.get(school.cityEn) ?? [];
    current.push({
      name: school.name,
      chineseName: school.chineseName,
    });
    schoolsByCity.set(school.cityEn, current);
  }

  const cities = cityRows.map((city) => ({
    cityEn: city.cityEn,
    cityZh: city.cityZh,
    universityCount: city.universityCount,
    featuredSchoolNames: (schoolsByCity.get(city.cityEn) ?? [])
      .slice(0, 3)
      .map((school) =>
        locale === "zh" ? school.chineseName : school.name ?? school.chineseName,
      ),
  }));

  return {
    classificationGroups,
    featuredUniversities,
    cities,
  };
}
