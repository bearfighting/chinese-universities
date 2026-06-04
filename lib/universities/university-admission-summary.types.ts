export type AdmissionOverviewStatus =
  | "open"
  | "upcoming"
  | "closed"
  | "unknown";

export type AdmissionProgramSummary = {
  categoryId: string;
  categorySlug: string;
  name: string;
  trackCount: number;
};

export type AdmissionTrack = {
  cycleId: string;
  cycleSlug: string;
  cycleLabel: string;
  admissionYear: number;
  intakeTerm: string | null;
};

export type AdmissionCycleOption = {
  cycleId: string;
  cycleLabel: string;
  admissionYear: number;
  applicationUrl: string | null;
};

export type AdmissionTrackGroup = {
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  cycles: AdmissionTrack[];
};

export type AdmissionStatusSummary = {
  cycleId: string;
  admissionYear: number;
  categorySlug: string;
  categoryName: string;
  cycleLabel: string;
  status: AdmissionOverviewStatus;
  opensAt: string | null;
  closesAt: string | null;
  displayDateText: string;
};

export type AdmissionRequirementSummary = {
  typeSlug: string;
  typeName: string;
  summary: string;
  fullText: string;
};

export type AdmissionApplicationDocumentSummary = {
  titleEn: string | null;
  titleZh: string | null;
  isRequired: boolean;
};

export type AdmissionRequirementSnapshot = {
  requirements: AdmissionRequirementSummary[];
};

export type AdmissionRequirementGroup = {
  cycleId: string;
  cycleLabel: string;
  admissionYear: number;
  requirements: AdmissionRequirementSummary[];
};

export type AdmissionRequirementsSummary = {
  groups: AdmissionRequirementGroup[];
};

export type AdmissionApplicationDocumentGroup = {
  cycleId: string;
  cycleLabel: string;
  admissionYear: number;
  documents: AdmissionApplicationDocumentSummary[];
};

export type AdmissionApplicationDocumentsSummary = {
  groups: AdmissionApplicationDocumentGroup[];
};

export type AdmissionUsefulLinkSummary = {
  title: string;
  description: string | null;
  url: string;
  linkTypeId: number;
  linkTypeSlug: string;
  displayOrder: number | null;
};

export type AdmissionUsefulLinkGroup = {
  cycleId: string;
  cycleLabel: string;
  admissionYear: number;
  applyOnlineLink: AdmissionUsefulLinkSummary | null;
  admissionGuideLink: AdmissionUsefulLinkSummary | null;
  programCatalogLinks: AdmissionUsefulLinkSummary[];
  resourceLinks: AdmissionUsefulLinkSummary[];
};

export type AdmissionUsefulLinksSummary = {
  groups: AdmissionUsefulLinkGroup[];
};

export type AdmissionTimelineItem = {
  cycleId: string;
  cycleLabel: string;
  title: string;
  dateLabel: string | null;
  description: string | null;
};

export type AdmissionTimelineGroup = {
  cycleId: string;
  cycleLabel: string;
  admissionYear: number;
  items: AdmissionTimelineItem[];
};

export type AdmissionTimelineSummary = {
  groups: AdmissionTimelineGroup[];
};

export type UniversityAdmissionSummary = {
  hasAdmissions: boolean;
  hasPrograms: boolean;
  hasTracks: boolean;
  hasStatuses: boolean;
  hasTimeline: boolean;
  hasRequirements: boolean;
  hasUsefulLinks: boolean;
  hasApplicationDocuments: boolean;
  admissionYears: number[];
  admissionCycles: AdmissionCycleOption[];
  availablePrograms: AdmissionProgramSummary[];
  admissionTracks: AdmissionTrackGroup[];
  currentStatuses: AdmissionStatusSummary[];
  timeline: AdmissionTimelineSummary | null;
  requirements: AdmissionRequirementsSummary;
  usefulLinks: AdmissionUsefulLinksSummary;
  applicationDocuments: AdmissionApplicationDocumentsSummary;
};
