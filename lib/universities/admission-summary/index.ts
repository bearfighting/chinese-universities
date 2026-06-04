import { mapUniversityAdmissionSummary } from "@/lib/data/admission-summary/mappers";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { fetchAdmissionSummaryRows } from "@/lib/data/admission-summary/queries";
import type { UniversityAdmissionSummary } from "@/lib/universities/university-admission-summary.types";
import { emptyAdmissionSummary } from "./utils";

export async function getUniversityAdmissionSummary(
  slug: string,
  locale: Locale = defaultLocale,
  referenceDate = new Date(),
): Promise<UniversityAdmissionSummary> {
  const rows = await fetchAdmissionSummaryRows(slug, locale);

  if (!rows) {
    return emptyAdmissionSummary();
  }

  return mapUniversityAdmissionSummary({
    rows,
    locale,
    referenceDate,
  });
}
