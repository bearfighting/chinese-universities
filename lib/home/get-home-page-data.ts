import { mapHomeCities, mapHomeClassificationGroups, mapHomeFeaturedUniversities } from "@/lib/data/home/mappers";
import {
  fetchFeaturedHomeUniversities,
  fetchHomeCitySchoolRows,
  fetchTopCitiesForHome,
  fetchTrackedHomeClassificationGroups,
} from "@/lib/data/home/queries";
import { fetchUniversityRankingsByUniversityIds } from "@/lib/data/university-rankings/queries";
import type { Locale } from "@/lib/i18n/config";
import type { UniversityRankingView } from "@/lib/university-rankings";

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
  const classificationRows = await fetchTrackedHomeClassificationGroups(locale);
  const classificationGroups = mapHomeClassificationGroups(classificationRows);

  const featuredRows = await fetchFeaturedHomeUniversities(locale);

  const featuredUniversityIds = featuredRows.map((row) => row.id);
  const featuredRankings = await fetchUniversityRankingsByUniversityIds(
    featuredUniversityIds,
  );
  const featuredUniversities = mapHomeFeaturedUniversities(
    featuredRows,
    featuredRankings,
  );

  const cityRows = await fetchTopCitiesForHome();
  const citySchoolRows = await fetchHomeCitySchoolRows(
    cityRows.map((row) => row.cityId),
  );
  const cities = mapHomeCities(cityRows, citySchoolRows, locale);

  return {
    classificationGroups,
    featuredUniversities,
    cities,
  };
}
