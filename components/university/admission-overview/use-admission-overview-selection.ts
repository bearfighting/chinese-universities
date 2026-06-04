"use client";

import { useMemo, useState } from "react";

import type { UniversityAdmissionSummary } from "@/lib/universities/university-admission-summary.types";

const DEFAULT_VISIBLE_ADMISSION_YEARS = 5;

export function useAdmissionOverviewSelection(
  data: UniversityAdmissionSummary,
) {
  const defaultYear = data.admissionYears[0] ?? null;
  const [selectedYear, setSelectedYear] = useState(defaultYear);

  const cyclesForSelectedYear = useMemo(
    () =>
      data.admissionCycles.filter(
        (cycle) => cycle.admissionYear === selectedYear,
      ),
    [data.admissionCycles, selectedYear],
  );

  const [requestedCycleId, setRequestedCycleId] = useState<string | null>(
    cyclesForSelectedYear[0]?.cycleId ?? null,
  );

  const selectedCycleId = cyclesForSelectedYear.some(
    (cycle) => cycle.cycleId === requestedCycleId,
  )
    ? requestedCycleId
    : (cyclesForSelectedYear[0]?.cycleId ?? null);

  const visibleYears = data.admissionYears.filter(
    (year, index) =>
      index < DEFAULT_VISIBLE_ADMISSION_YEARS || year === selectedYear,
  );
  const hiddenYears = data.admissionYears.filter(
    (year) => !visibleYears.includes(year),
  );

  const filteredTracks = data.admissionTracks
    .map((group) => ({
      ...group,
      cycles: group.cycles.filter(
        (cycle) => cycle.admissionYear === selectedYear,
      ),
    }))
    .filter((group) => group.cycles.length > 0);

  const filteredStatuses = data.currentStatuses.filter(
    (item) => item.admissionYear === selectedYear,
  );

  const selectedTimelineGroup =
    data.timeline?.groups.find((group) => group.cycleId === selectedCycleId) ??
    null;
  const selectedRequirementGroup =
    data.requirements.groups.find((group) => group.cycleId === selectedCycleId) ??
    null;
  const selectedApplicationDocumentGroup =
    data.applicationDocuments.groups.find(
      (group) => group.cycleId === selectedCycleId,
    ) ?? null;
  const selectedUsefulLinksGroup =
    data.usefulLinks.groups.find((group) => group.cycleId === selectedCycleId) ??
    null;

  return {
    selectedYear,
    setSelectedYear,
    visibleYears,
    hiddenYears,
    cyclesForSelectedYear,
    selectedCycleId,
    setRequestedCycleId,
    filteredTracks,
    filteredStatuses,
    selectedTimelineGroup,
    selectedRequirementGroup,
    selectedApplicationDocumentGroup,
    selectedUsefulLinksGroup,
  };
}
