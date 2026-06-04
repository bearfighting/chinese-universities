import type { Locale } from "@/lib/i18n/config";
import type { UniversityAdmissionSummary } from "@/lib/universities/university-admission-summary.types";
import { buildApplicationDocumentSummary } from "@/lib/universities/admission-summary/documents";
import { buildRequirementSnapshot } from "@/lib/universities/admission-summary/requirements";
import { buildCurrentStatuses } from "@/lib/universities/admission-summary/statuses";
import {
  buildAdmissionCycleOptions,
  buildAdmissionTracks,
  buildAdmissionYears,
  buildAvailablePrograms,
} from "@/lib/universities/admission-summary/tracks";
import { buildAdmissionTimeline } from "@/lib/universities/admission-summary/timeline";
import { buildUsefulLinksSummary } from "@/lib/universities/admission-summary/useful-links";

import type { AdmissionSummaryRows } from "./queries";

export function mapUniversityAdmissionSummary(params: {
  rows: AdmissionSummaryRows;
  locale: Locale;
  referenceDate: Date;
}): UniversityAdmissionSummary {
  const {
    rows: {
      categoryRows,
      cycleRows,
      roundRows,
      processRows,
      requirementRows,
      applicationDocumentRows,
      applicationLinkRows,
    },
    locale,
    referenceDate,
  } = params;

  const availablePrograms = buildAvailablePrograms(cycleRows);
  const admissionTracks = buildAdmissionTracks(cycleRows);
  const currentStatuses = buildCurrentStatuses(
    cycleRows,
    roundRows,
    processRows,
    referenceDate,
    locale,
  );
  const timeline = buildAdmissionTimeline(
    cycleRows,
    roundRows,
    processRows,
    referenceDate,
    locale,
  );
  const requirements = buildRequirementSnapshot(
    cycleRows,
    requirementRows,
    locale,
  );
  const usefulLinks = buildUsefulLinksSummary(
    cycleRows,
    applicationLinkRows,
    locale,
  );
  const applicationDocuments = buildApplicationDocumentSummary(
    cycleRows,
    applicationDocumentRows,
  );
  const admissionCycles = buildAdmissionCycleOptions(
    cycleRows,
    timeline,
    requirements,
    usefulLinks,
    applicationDocuments,
    applicationLinkRows,
  );
  const admissionYears = buildAdmissionYears(admissionCycles);

  return {
    hasAdmissions: categoryRows.length > 0,
    hasPrograms: availablePrograms.length > 0,
    hasTracks: admissionTracks.length > 0,
    hasStatuses: currentStatuses.length > 0,
    hasTimeline: timeline !== null && timeline.groups.length > 0,
    hasRequirements: requirements.groups.length > 0,
    hasUsefulLinks: usefulLinks.groups.length > 0,
    hasApplicationDocuments: applicationDocuments.groups.length > 0,
    admissionYears,
    admissionCycles,
    availablePrograms,
    admissionTracks,
    currentStatuses,
    timeline,
    requirements,
    usefulLinks,
    applicationDocuments,
  };
}
