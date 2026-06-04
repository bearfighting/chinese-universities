import type { Locale } from "@/lib/i18n/config";
import type {
  AdmissionUsefulLinkSummary,
  UniversityAdmissionSummary,
} from "@/lib/universities/university-admission-summary.types";

import type { AdmissionCycleRow, AdmissionLinkRow } from "./internal-types";
import {
  dedupeUsefulLinks,
  getLocalizedLinkDescription,
  getLocalizedLinkTitle,
  isAdmissionGuideLinkType,
  isApplyOnlineLinkType,
  isProgramCatalogLinkType,
  trimToNull,
} from "./utils";

export function buildUsefulLinksSummary(
  cycleRows: AdmissionCycleRow[],
  linkRows: AdmissionLinkRow[],
  locale: Locale,
): UniversityAdmissionSummary["usefulLinks"] {
  const linksByCycle = new Map<string, AdmissionLinkRow[]>();
  const generalLinkRows = linkRows.filter((row) => row.cycleId === null);

  for (const row of linkRows) {
    if (!row.cycleId) {
      continue;
    }

    const current = linksByCycle.get(row.cycleId) ?? [];
    current.push(row);
    linksByCycle.set(row.cycleId, current);
  }

  const groups = cycleRows
    .map((cycle) => {
      const cycleSpecificLinks = normalizeUsefulLinkRows(
        linksByCycle.get(cycle.cycleId) ?? [],
        locale,
      );
      const generalLinks = normalizeUsefulLinkRows(generalLinkRows, locale);
      const applyOnlineLink =
        cycleSpecificLinks.find((link) => isApplyOnlineLinkType(link.linkTypeSlug)) ??
        generalLinks.find((link) => isApplyOnlineLinkType(link.linkTypeSlug)) ??
        null;
      const admissionGuideLink =
        cycleSpecificLinks.find((link) => isAdmissionGuideLinkType(link.linkTypeSlug)) ??
        generalLinks.find((link) => isAdmissionGuideLinkType(link.linkTypeSlug)) ??
        null;
      const programCatalogLinks = dedupeUsefulLinks(
        cycleSpecificLinks.filter((link) => isProgramCatalogLinkType(link.linkTypeSlug)),
      );
      const resourceLinks = dedupeUsefulLinks(
        generalLinks.filter(
          (link) =>
            link.url !== applyOnlineLink?.url &&
            link.url !== admissionGuideLink?.url,
        ),
      );

      if (
        !applyOnlineLink &&
        !admissionGuideLink &&
        programCatalogLinks.length === 0 &&
        resourceLinks.length === 0
      ) {
        return null;
      }

      return {
        cycleId: cycle.cycleId,
        cycleLabel: cycle.cycleLabel,
        admissionYear: cycle.admissionYear,
        applyOnlineLink,
        admissionGuideLink,
        programCatalogLinks,
        resourceLinks,
      };
    })
    .filter((group) => group !== null);

  return {
    groups,
  };
}

function normalizeUsefulLinkRows(
  rows: AdmissionLinkRow[],
  locale: Locale,
): AdmissionUsefulLinkSummary[] {
  return rows
    .map((row): AdmissionUsefulLinkSummary | null => {
      const title = getLocalizedLinkTitle(row, locale);
      const url = trimToNull(row.url);

      if (!title || !url) {
        return null;
      }

      return {
        title,
        description: getLocalizedLinkDescription(row, locale),
        url,
        linkTypeId: row.linkTypeId,
        linkTypeSlug: row.linkTypeSlug,
        displayOrder: row.displayOrder,
      };
    })
    .filter((row): row is AdmissionUsefulLinkSummary => row !== null)
    .sort((left, right) => {
      const leftOrder = left.displayOrder ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = right.displayOrder ?? Number.MAX_SAFE_INTEGER;

      if (leftOrder !== rightOrder) {
        return leftOrder - rightOrder;
      }

      return left.title.localeCompare(right.title);
    });
}
