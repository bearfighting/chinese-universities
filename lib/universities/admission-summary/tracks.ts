import type {
  AdmissionProgramSummary,
  AdmissionTrackGroup,
  UniversityAdmissionSummary,
} from "@/lib/universities/university-admission-summary.types";

import type { AdmissionCycleRow, AdmissionLinkRow } from "./internal-types";
import { compareApplicationLinks, trimToNull } from "./utils";

export function buildAvailablePrograms(
  cycleRows: AdmissionCycleRow[],
): AdmissionProgramSummary[] {
  const programsByCategory = new Map<string, AdmissionProgramSummary>();

  for (const row of cycleRows) {
    const current = programsByCategory.get(row.categoryId);

    if (current) {
      current.trackCount += 1;
      continue;
    }

    programsByCategory.set(row.categoryId, {
      categoryId: row.categoryId,
      categorySlug: row.categorySlug,
      name: row.categoryName,
      trackCount: 1,
    });
  }

  return [...programsByCategory.values()];
}

export function buildAdmissionTracks(
  cycleRows: AdmissionCycleRow[],
): AdmissionTrackGroup[] {
  const groups = new Map<string, AdmissionTrackGroup>();

  for (const row of cycleRows) {
    const current = groups.get(row.categoryId);

    if (current) {
      current.cycles.push({
        cycleId: row.cycleId,
        cycleSlug: row.cycleSlug,
        cycleLabel: row.cycleLabel,
        admissionYear: row.admissionYear,
        intakeTerm: row.intakeTerm,
      });
      continue;
    }

    groups.set(row.categoryId, {
      categoryId: row.categoryId,
      categorySlug: row.categorySlug,
      categoryName: row.categoryName,
      cycles: [
        {
          cycleId: row.cycleId,
          cycleSlug: row.cycleSlug,
          cycleLabel: row.cycleLabel,
          admissionYear: row.admissionYear,
          intakeTerm: row.intakeTerm,
        },
      ],
    });
  }

  return [...groups.values()];
}

export function buildAdmissionYears(
  admissionCycles: UniversityAdmissionSummary["admissionCycles"],
) {
  return [...new Set(admissionCycles.map((cycle) => cycle.admissionYear))].sort(
    (left, right) => right - left,
  );
}

export function buildAdmissionCycleOptions(
  cycleRows: AdmissionCycleRow[],
  timeline: UniversityAdmissionSummary["timeline"],
  requirements: UniversityAdmissionSummary["requirements"],
  usefulLinks: UniversityAdmissionSummary["usefulLinks"],
  applicationDocuments: UniversityAdmissionSummary["applicationDocuments"],
  applicationLinkRows: AdmissionLinkRow[],
) {
  const visibleCycleIds = new Set<string>();
  const applicationLinkByCycle = buildApplicationLinkByCycle(applicationLinkRows);

  for (const group of timeline?.groups ?? []) {
    visibleCycleIds.add(group.cycleId);
  }

  for (const group of requirements.groups) {
    visibleCycleIds.add(group.cycleId);
  }

  for (const group of usefulLinks.groups) {
    visibleCycleIds.add(group.cycleId);
  }

  for (const group of applicationDocuments.groups) {
    visibleCycleIds.add(group.cycleId);
  }

  return cycleRows
    .filter(
      (row) =>
        visibleCycleIds.size === 0 || visibleCycleIds.has(row.cycleId),
    )
    .map((row) => ({
      cycleId: row.cycleId,
      cycleLabel: row.cycleLabel,
      admissionYear: row.admissionYear,
      applicationUrl: applicationLinkByCycle.get(row.cycleId) ?? null,
    }));
}

function buildApplicationLinkByCycle(applicationLinkRows: AdmissionLinkRow[]) {
  const rowsByCycle = new Map<string, AdmissionLinkRow[]>();

  for (const row of applicationLinkRows) {
    if (!row.cycleId) {
      continue;
    }

    const current = rowsByCycle.get(row.cycleId) ?? [];
    current.push(row);
    rowsByCycle.set(row.cycleId, current);
  }

  return new Map(
    [...rowsByCycle.entries()].map(([cycleId, rows]) => {
      const bestRow = [...rows].sort(compareApplicationLinks)[0];
      return [cycleId, trimToNull(bestRow?.url ?? null)];
    }),
  );
}
