export type AdmissionCycleRow = {
  cycleId: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  cycleSlug: string;
  cycleLabel: string;
  admissionYear: number;
  intakeTerm: string | null;
  opensAt: string | null;
  closesAt: string | null;
};

export type AdmissionRoundRow = {
  cycleId: string;
  opensAt: string | null;
  closesAt: string | null;
};

export type RequirementRow = {
  cycleId: string;
  requirementId: string;
  typeSlug: string;
  typeName: string;
  title: string | null;
  content: string | null;
  priority: number | null;
  displayOrder: number | null;
  summaryPriority: number;
};

export type ApplicationDocumentRow = {
  cycleId: string;
  titleEn: string | null;
  titleZh: string | null;
  isRequired: boolean | null;
  displayOrder: number | null;
};

export type AdmissionProcessRow = {
  cycleId: string;
  stageOrder: number;
  processType: string;
  title: string | null;
  description: string | null;
  dateNote: string | null;
  startsAt: string | null;
  endsAt: string | null;
};

export type AdmissionLinkRow = {
  cycleId: string | null;
  titleEn: string | null;
  titleZh: string | null;
  descriptionEn: string | null;
  descriptionZh: string | null;
  url: string | null;
  linkTypeId: number;
  linkTypeSlug: string;
  isPrimary: boolean | null;
  displayOrder: number | null;
};

export type AdmissionCategoryRow = {
  categoryId: string;
  categorySlug: string;
  categoryName: string;
};
