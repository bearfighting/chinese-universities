import { notFound } from "next/navigation";

import { mapUniversityDetailPageData } from "@/lib/data/universities/mappers";
import { fetchUniversityRankingsByUniversityId } from "@/lib/data/university-rankings/queries";
import {
  fetchUniversityClassificationNames,
  fetchUniversityDetailBase,
} from "@/lib/data/universities/queries";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { getUniversityAdmissionSummary } from "@/lib/universities/get-university-admission-summary";
import type { UniversityDetailPageData } from "@/lib/universities/university-detail.types";

export async function getUniversityDetailPageData(
  slug: string,
  locale: Locale = defaultLocale,
): Promise<UniversityDetailPageData> {
  const databaseUniversity = await fetchUniversityDetailBase(slug, locale);

  if (!databaseUniversity) {
    notFound();
  }

  const [classificationRows, rankings, admissionSummary] = await Promise.all([
    fetchUniversityClassificationNames(databaseUniversity.id, locale),
    fetchUniversityRankingsByUniversityId(databaseUniversity.id),
    getUniversityAdmissionSummary(slug, locale),
  ]);

  const classifications = classificationRows.map((row) => row.name);

  return mapUniversityDetailPageData({
    locale,
    university: databaseUniversity,
    classifications,
    rankings,
    admissionSummary,
  });
}
