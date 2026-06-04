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

export type AdmissionTrackGroup = {
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  cycles: AdmissionTrack[];
};

export type AdmissionStatusSummary = {
  cycleId: string;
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

export type AdmissionRequirementSnapshot = {
  keyRequirements: AdmissionRequirementSummary[];
  generalRequirements: AdmissionRequirementSummary[];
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
  availablePrograms: AdmissionProgramSummary[];
  admissionTracks: AdmissionTrackGroup[];
  currentStatuses: AdmissionStatusSummary[];
  timeline: AdmissionTimelineSummary | null;
  requirements: AdmissionRequirementSnapshot;
};
