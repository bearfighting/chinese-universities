import type { Locale } from "@/lib/i18n/config";
import type {
  AdmissionRequirementSnapshot,
  AdmissionRequirementSummary,
  UniversityAdmissionSummary,
} from "@/lib/universities/university-admission-summary.types";

import type { AdmissionCycleRow, RequirementRow } from "./internal-types";
import {
  compareRequirements,
  dedupeRequirementSummaries,
  getRequirementFullText,
  getRequirementSummaryText,
} from "./utils";

export function buildRequirementSnapshot(
  cycleRows: AdmissionCycleRow[],
  requirementRows: RequirementRow[],
  locale: Locale,
): UniversityAdmissionSummary["requirements"] {
  const cycleLabels = new Map(
    cycleRows.map((row) => [row.cycleId, row.cycleLabel] as const),
  );
  const requirementsByCycle = new Map<string, RequirementRow[]>();

  for (const row of requirementRows) {
    const current = requirementsByCycle.get(row.cycleId) ?? [];
    current.push(row);
    requirementsByCycle.set(row.cycleId, current);
  }

  const groups = cycleRows
    .map((cycle) => {
      const rows = requirementsByCycle.get(cycle.cycleId) ?? [];
      const snapshot = buildRequirementCycleSnapshot(rows, locale);

      if (snapshot.requirements.length === 0) {
        return null;
      }

      return {
        cycleId: cycle.cycleId,
        cycleLabel: cycleLabels.get(cycle.cycleId) ?? cycle.cycleLabel,
        admissionYear: cycle.admissionYear,
        ...snapshot,
      };
    })
    .filter((group) => group !== null);

  return {
    groups,
  };
}

function buildRequirementCycleSnapshot(
  requirementRows: RequirementRow[],
  locale: Locale,
): AdmissionRequirementSnapshot {
  if (requirementRows.length === 0) {
    return {
      requirements: [],
    };
  }

  const toSummary = (row: RequirementRow): AdmissionRequirementSummary => ({
    typeSlug: row.typeSlug,
    typeName: row.typeName,
    summary: getRequirementSummaryText(row, locale),
    fullText: getRequirementFullText(row, locale),
  });

  return {
    requirements: dedupeRequirementSummaries(
      requirementRows.sort(compareRequirements).map(toSummary),
    ),
  };
}
