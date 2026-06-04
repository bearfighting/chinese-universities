import { describe, expect, it } from "vitest";

import { mapUniversityAdmissionSummary } from "@/lib/data/admission-summary/mappers";
import type { AdmissionSummaryRows } from "@/lib/data/admission-summary/queries";

describe("mapUniversityAdmissionSummary", () => {
  it("returns an empty-shaped summary when no admission data groups exist", () => {
    const rows: AdmissionSummaryRows = {
      categoryRows: [],
      cycleRows: [],
      roundRows: [],
      processRows: [],
      requirementRows: [],
      applicationDocumentRows: [],
      applicationLinkRows: [],
    };

    const summary = mapUniversityAdmissionSummary({
      rows,
      locale: "en",
      referenceDate: new Date("2026-06-04T00:00:00.000Z"),
    });

    expect(summary.hasAdmissions).toBe(false);
    expect(summary.hasTracks).toBe(false);
    expect(summary.hasStatuses).toBe(false);
    expect(summary.admissionYears).toEqual([]);
    expect(summary.admissionCycles).toEqual([]);
  });

  it("builds admission years, cycles, and status from a minimal cycle dataset", () => {
    const rows: AdmissionSummaryRows = {
      categoryRows: [
        {
          categoryId: "cat-undergrad",
          categorySlug: "undergraduate",
          categoryName: "Undergraduate",
        },
      ],
      cycleRows: [
        {
          cycleId: "cycle-2025",
          categoryId: "cat-undergrad",
          categorySlug: "undergraduate",
          categoryName: "Undergraduate",
          cycleSlug: "undergrad-2025",
          cycleLabel: "2025 Undergraduate Admissions",
          admissionYear: 2025,
          intakeTerm: "Fall",
          opensAt: "2025-01-01T00:00:00.000Z",
          closesAt: "2025-02-01T00:00:00.000Z",
        },
        {
          cycleId: "cycle-2026",
          categoryId: "cat-undergrad",
          categorySlug: "undergraduate",
          categoryName: "Undergraduate",
          cycleSlug: "undergrad-2026",
          cycleLabel: "2026 Undergraduate Admissions",
          admissionYear: 2026,
          intakeTerm: "Fall",
          opensAt: "2026-06-10T00:00:00.000Z",
          closesAt: "2026-07-10T00:00:00.000Z",
        },
      ],
      roundRows: [],
      processRows: [],
      requirementRows: [],
      applicationDocumentRows: [],
      applicationLinkRows: [],
    };

    const summary = mapUniversityAdmissionSummary({
      rows,
      locale: "en",
      referenceDate: new Date("2026-06-04T00:00:00.000Z"),
    });

    expect(summary.hasAdmissions).toBe(true);
    expect(summary.hasTracks).toBe(true);
    expect(summary.hasStatuses).toBe(true);
    expect(summary.admissionYears).toEqual([2026, 2025]);
    expect(summary.admissionCycles.map((cycle) => cycle.cycleId)).toEqual([
      "cycle-2025",
      "cycle-2026",
    ]);
    expect(summary.currentStatuses[0]?.cycleId).toBe("cycle-2026");
    expect(summary.currentStatuses[0]?.status).toBe("upcoming");
  });
});
