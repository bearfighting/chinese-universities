import type {
  AdmissionApplicationDocumentSummary,
  UniversityAdmissionSummary,
} from "@/lib/universities/university-admission-summary.types";

import type { AdmissionCycleRow, ApplicationDocumentRow } from "./internal-types";
import { dedupeApplicationDocuments, trimToNull } from "./utils";

export function buildApplicationDocumentSummary(
  cycleRows: AdmissionCycleRow[],
  applicationDocumentRows: ApplicationDocumentRow[],
): UniversityAdmissionSummary["applicationDocuments"] {
  const documentsByCycle = new Map<string, ApplicationDocumentRow[]>();

  for (const row of applicationDocumentRows) {
    const current = documentsByCycle.get(row.cycleId) ?? [];
    current.push(row);
    documentsByCycle.set(row.cycleId, current);
  }

  const groups = cycleRows
    .map((cycle) => {
      const rows = documentsByCycle.get(cycle.cycleId) ?? [];
      const documents = dedupeApplicationDocuments(
        rows.map(
          (row): AdmissionApplicationDocumentSummary => ({
            titleEn: trimToNull(row.titleEn),
            titleZh: trimToNull(row.titleZh),
            isRequired: row.isRequired ?? true,
          }),
        ),
      );

      if (documents.length === 0) {
        return null;
      }

      return {
        cycleId: cycle.cycleId,
        cycleLabel: cycle.cycleLabel,
        admissionYear: cycle.admissionYear,
        documents,
      };
    })
    .filter((group) => group !== null);

  return {
    groups,
  };
}
