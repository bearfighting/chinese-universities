import type {
  HomeCity,
  HomeClassificationGroup,
  HomeFeaturedUniversity,
} from "@/lib/home/get-home-page-data";
import type { Locale } from "@/lib/i18n/config";
import { attachPrimaryRankings, sortEntitiesByPrimaryRanking } from "@/lib/data/university-rankings/mappers";
import type { RankingRecord } from "@/lib/university-rankings";

type FeaturedUniversityRow = {
  id: string;
  name: string | null;
  chineseName: string;
  city: string | null;
  slug: string | null;
  website: string | null;
};

type HomeCityRow = {
  cityId: string;
  cityEn: string;
  cityZh: string | null;
  universityCount: number;
};

type HomeCitySchoolRow = {
  cityEn: string;
  name: string | null;
  chineseName: string;
};

export function mapHomeClassificationGroups(
  rows: Array<{
    code: string;
    name: string;
    fullName: string | null;
    description: string;
    universityCount: number;
  }>,
): HomeClassificationGroup[] {
  return rows.map((group) => ({
    code: group.code,
    name: group.name,
    fullName: group.fullName,
    description: group.description,
    universityCount: group.universityCount,
  }));
}

export function mapHomeFeaturedUniversities(
  rows: FeaturedUniversityRow[],
  rankingRecords: RankingRecord[],
): HomeFeaturedUniversity[] {
  return sortEntitiesByPrimaryRanking(
    attachPrimaryRankings(rows, rankingRecords),
  )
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
}

export function mapHomeCities(
  cityRows: HomeCityRow[],
  citySchoolRows: HomeCitySchoolRow[],
  locale: Locale,
): HomeCity[] {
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

  return cityRows.map((city) => ({
    cityEn: city.cityEn,
    cityZh: city.cityZh,
    universityCount: city.universityCount,
    featuredSchoolNames: (schoolsByCity.get(city.cityEn) ?? [])
      .slice(0, 3)
      .map((school) =>
        locale === "zh" ? school.chineseName : school.name ?? school.chineseName,
      ),
  }));
}
