import { defaultLocale, type Locale } from "@/lib/i18n/config";
import type {
  AdmissionApplicationDocumentSummary,
  AdmissionOverviewStatus,
  AdmissionRequirementSummary,
  UniversityAdmissionSummary,
} from "@/lib/universities/university-admission-summary.types";

import type { AdmissionLinkRow, RequirementRow } from "./internal-types";

const requirementTypePriority: Record<string, number> = {
  language_requirement: 100,
  exam_requirement: 95,
  academic_requirement: 90,
  age_requirement: 85,
  nationality_requirement: 80,
  residency_requirement: 75,
  interview_requirement: 70,
  education_requirement: 60,
  identity_requirement: 20,
  financial_requirement: 15,
  health_requirement: 10,
  conduct_requirement: 10,
  other_requirement: 0,
};

const requirementSummaryCopy: Record<string, { en: string; zh: string }> = {
  identity_requirement: {
    en: "Non-Chinese citizen with a valid passport",
    zh: "非中国籍申请人并持有有效护照",
  },
  education_requirement: {
    en: "Required previous academic qualification",
    zh: "具备相应前置学历要求",
  },
  language_requirement: {
    en: "Chinese or English language proficiency required",
    zh: "需满足中文或英文语言能力要求",
  },
  health_requirement: {
    en: "Good physical and mental health",
    zh: "身心健康",
  },
  conduct_requirement: {
    en: "Good conduct and compliance with laws",
    zh: "品行良好并遵守法律法规",
  },
};

export function trimToNull(value: string | null) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

export function getLocalizedLinkTitle(
  row: AdmissionLinkRow,
  locale: Locale = defaultLocale,
) {
  return locale === "zh"
    ? trimToNull(row.titleZh) ?? trimToNull(row.titleEn)
    : trimToNull(row.titleEn) ?? trimToNull(row.titleZh);
}

export function getLocalizedLinkDescription(
  row: AdmissionLinkRow,
  locale: Locale = defaultLocale,
) {
  return locale === "zh"
    ? trimToNull(row.descriptionZh) ?? trimToNull(row.descriptionEn)
    : trimToNull(row.descriptionEn) ?? trimToNull(row.descriptionZh);
}

export function getApplicationLinkScore(row: AdmissionLinkRow) {
  const haystack = [
    row.linkTypeSlug,
    row.titleEn,
    row.titleZh,
    row.descriptionEn,
    row.descriptionZh,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    haystack.includes("apply") ||
    haystack.includes("application") ||
    haystack.includes("online_application") ||
    haystack.includes("portal") ||
    haystack.includes("申请") ||
    haystack.includes("报名")
  ) {
    return 2;
  }

  if (row.isPrimary) {
    return 1;
  }

  return 0;
}

export function compareApplicationLinks(
  left: AdmissionLinkRow,
  right: AdmissionLinkRow,
) {
  const leftScore = getApplicationLinkScore(left);
  const rightScore = getApplicationLinkScore(right);

  if (leftScore !== rightScore) {
    return rightScore - leftScore;
  }

  const leftPrimary = left.isPrimary ? 1 : 0;
  const rightPrimary = right.isPrimary ? 1 : 0;

  if (leftPrimary !== rightPrimary) {
    return rightPrimary - leftPrimary;
  }

  const leftOrder = left.displayOrder ?? Number.MAX_SAFE_INTEGER;
  const rightOrder = right.displayOrder ?? Number.MAX_SAFE_INTEGER;

  if (leftOrder !== rightOrder) {
    return leftOrder - rightOrder;
  }

  const leftTitle = getLocalizedLinkTitle(left) ?? "";
  const rightTitle = getLocalizedLinkTitle(right) ?? "";

  return leftTitle.localeCompare(rightTitle);
}

export function isApplyOnlineLinkType(slug: string) {
  return [
    "apply_online",
    "online_application",
    "application_portal",
    "apply_now",
  ].includes(slug);
}

export function isAdmissionGuideLinkType(slug: string) {
  return [
    "admission_guide",
    "admissions_guide",
    "admission_brochure",
    "admissions_brochure",
    "admission_handbook",
    "admission_booklet",
  ].includes(slug);
}

export function isProgramCatalogLinkType(slug: string) {
  return [
    "program_catalog",
    "programme_catalog",
    "program_list",
    "programs",
    "majors_catalog",
  ].includes(slug);
}

export function dedupeRequirementSummaries(
  requirements: AdmissionRequirementSummary[],
) {
  const seen = new Set<string>();

  return requirements.filter((requirement) => {
    const key = `${requirement.typeSlug}:${requirement.summary.trim().toLowerCase()}`;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function dedupeApplicationDocuments(
  documents: AdmissionApplicationDocumentSummary[],
) {
  const seen = new Set<string>();

  return documents.filter((document) => {
    const key = `${document.titleEn ?? ""}::${document.titleZh ?? ""}`
      .trim()
      .toLowerCase();

    if (!key || seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function getRequirementSummaryText(row: RequirementRow, locale: Locale) {
  if (row.content && row.content.trim().length > 0) {
    return formatRequirementPreview(row.content, locale);
  }

  if (row.title && row.title.trim().length > 0) {
    return formatRequirementPreview(row.title, locale);
  }

  if (row.typeSlug in requirementSummaryCopy) {
    const copy =
      requirementSummaryCopy[
        row.typeSlug as keyof typeof requirementSummaryCopy
      ];

    return locale === "zh" ? copy.zh : copy.en;
  }

  return row.typeName;
}

export function getRequirementFullText(row: RequirementRow, locale: Locale) {
  if (row.content && row.content.trim().length > 0) {
    return row.content.trim();
  }

  if (row.title && row.title.trim().length > 0) {
    return row.title.trim();
  }

  if (row.typeSlug in requirementSummaryCopy) {
    const copy =
      requirementSummaryCopy[
        row.typeSlug as keyof typeof requirementSummaryCopy
      ];

    return locale === "zh" ? copy.zh : copy.en;
  }

  return row.typeName;
}

export function formatRequirementPreview(value: string, locale: Locale) {
  const firstLine = value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);

  const normalized = firstLine ?? value.trim();
  const maxLength = locale === "zh" ? 36 : 88;

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength).trimEnd()}...`;
}

export function compareRequirements(left: RequirementRow, right: RequirementRow) {
  const leftOrder = left.displayOrder ?? Number.MAX_SAFE_INTEGER;
  const rightOrder = right.displayOrder ?? Number.MAX_SAFE_INTEGER;

  if (leftOrder !== rightOrder) {
    return leftOrder - rightOrder;
  }

  const leftPriority =
    left.summaryPriority ?? requirementTypePriority[left.typeSlug] ?? 0;
  const rightPriority =
    right.summaryPriority ?? requirementTypePriority[right.typeSlug] ?? 0;

  if (leftPriority !== rightPriority) {
    return rightPriority - leftPriority;
  }

  return left.typeSlug.localeCompare(right.typeSlug);
}

export function getStatusRank(status: AdmissionOverviewStatus) {
  if (status === "open") return 0;
  if (status === "upcoming") return 1;
  if (status === "closed") return 2;
  return 3;
}

export function normalizeStatus(status: string): AdmissionOverviewStatus {
  if (status === "open" || status === "upcoming" || status === "closed") {
    return status;
  }

  return "unknown";
}

export function formatShortDate(value: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

export function dedupeUsefulLinks<T extends { url: string; title: string }>(
  links: T[],
) {
  const seen = new Set<string>();

  return links.filter((link) => {
    const key = `${link.url}::${link.title}`.trim().toLowerCase();

    if (!key || seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function emptyAdmissionSummary(): UniversityAdmissionSummary {
  return {
    hasAdmissions: false,
    hasPrograms: false,
    hasTracks: false,
    hasStatuses: false,
    hasTimeline: false,
    hasRequirements: false,
    hasUsefulLinks: false,
    hasApplicationDocuments: false,
    admissionYears: [],
    admissionCycles: [],
    availablePrograms: [],
    admissionTracks: [],
    currentStatuses: [],
    timeline: null,
    requirements: {
      groups: [],
    },
    usefulLinks: {
      groups: [],
    },
    applicationDocuments: {
      groups: [],
    },
  };
}
