import type { Locale } from "@/lib/i18n/config";
import type {
  UniversityAboutSectionBlock,
  UniversityAboutSectionData,
} from "@/lib/universities/university-detail.types";

export function getStrengthHighlightTags(strengths: string[], locale: Locale) {
  const tags: string[] = [];

  for (const strength of strengths) {
    const [group, details] =
      locale === "zh" ? strength.split("：") : strength.split(":");

    if (group) {
      tags.push(simplifyStrengthTag(group.trim(), locale));
    }

    if (details) {
      const items = details
        .split(locale === "zh" ? "、" : ",")
        .map((item) => item.trim())
        .filter(Boolean);

      for (const item of items) {
        const simplified = simplifyStrengthTag(item, locale);

        if (!tags.includes(simplified)) {
          tags.push(simplified);
        }
      }
    }
  }

  return tags.slice(0, 6);
}

export function simplifyStrengthTag(tag: string, locale: Locale) {
  if (locale === "zh") {
    if (tag.includes("人文")) return "人文";
    if (tag.includes("社科")) return "社科";
    if (tag.includes("经济")) return "经济学";
    if (tag.includes("政治")) return "国际关系";
    if (tag.includes("医学")) return "医学";
    if (tag.includes("理学")) return "基础理学";
    return tag;
  }

  const normalized = tag.toLowerCase();

  if (normalized.includes("humanities")) return "Humanities";
  if (normalized.includes("social sciences")) return "Social Sciences";
  if (normalized.includes("economics")) return "Economics";
  if (normalized.includes("political science")) return "International Relations";
  if (normalized.includes("medical")) return "Medicine";
  if (normalized.includes("basic sciences")) return "Basic Sciences";
  return tag;
}

export function buildUniversityAboutSection(params: {
  locale: Locale;
  title: string;
  displayName: string;
  city: string;
  summary: string;
  internationalStudentLife: string | null;
  strengths: string[];
  classifications: string[];
  internationalStudentCount: number | null;
}): UniversityAboutSectionData {
  const {
    locale,
    title,
    displayName,
    city,
    summary,
    internationalStudentLife,
    strengths,
    classifications,
    internationalStudentCount,
  } = params;

  return {
    title,
    quickHighlightsTitle: locale === "zh" ? "重点亮点" : "Quick Highlights",
    quickHighlights: buildQuickHighlights({
      locale,
      city,
      classifications,
      internationalStudentCount,
      strengths,
    }),
    sections: buildAboutSections({
      locale,
      displayName,
      summary,
      internationalStudentLife,
      strengths,
    }),
  };
}

function buildAboutSections(params: {
  locale: Locale;
  displayName: string;
  summary: string;
  internationalStudentLife: string | null;
  strengths: string[];
}): UniversityAboutSectionBlock[] {
  const { locale, displayName, summary, internationalStudentLife, strengths } =
    params;
  const strengthTags = getStrengthHighlightTags(strengths, locale);

  return [
    {
      title: locale === "zh" ? "学校概览" : "Overview",
      content: summary,
    },
    {
      title: locale === "zh" ? "学术声誉" : "Academic Reputation",
      content:
        strengthTags.length > 0
          ? locale === "zh"
            ? `${displayName}在${joinLocalizedList(strengthTags, locale)}等领域具有鲜明优势，是中国最受关注的高水平研究型大学之一。`
            : `${displayName} is especially known for strengths in ${joinLocalizedList(strengthTags, locale)}, making it one of China's most respected research universities.`
          : locale === "zh"
            ? `${displayName}在多个学科方向具有稳定的学术声誉，并持续吸引国内外优秀学生与学者。`
            : `${displayName} maintains a strong academic reputation across multiple disciplines and continues to attract students and scholars from around the world.`,
    },
    {
      title: locale === "zh" ? "国际化环境" : "International Environment",
      content:
        internationalStudentLife ??
        (locale === "zh"
          ? `${displayName}拥有活跃的国际学生群体，并通过交换项目、合作院校和多语言支持营造更开放的学习环境。`
          : `${displayName} supports a highly international learning environment through exchange programs, global partnerships, and resources designed for students from around the world.`),
    },
  ];
}

function buildQuickHighlights(params: {
  locale: Locale;
  city: string;
  classifications: string[];
  internationalStudentCount: number | null;
  strengths: string[];
}) {
  const { locale, city, classifications, internationalStudentCount, strengths } =
    params;
  const highlights: string[] = [];
  const normalizedClassifications = classifications.map((item) =>
    item.toLowerCase(),
  );
  const strengthTags = getStrengthHighlightTags(strengths, locale);

  if (normalizedClassifications.some((item) => item.includes("c9"))) {
    highlights.push(
      locale === "zh"
        ? "中国顶尖大学联盟成员"
        : "Member of China's top university league",
    );
  }

  if (
    strengthTags.some(
      (item) =>
        item.toLowerCase().includes("humanities") || item.includes("人文"),
    )
  ) {
    highlights.push(
      locale === "zh"
        ? "在人文与社会科学领域表现突出"
        : "Outstanding in humanities and social sciences",
    );
  }

  highlights.push(
    locale === "zh" ? "拥有卓越的国际声誉" : "Strong international reputation",
  );
  highlights.push(
    locale === "zh" ? "提供丰富的研究机会" : "Extensive research opportunities",
  );
  highlights.push(locale === "zh" ? `位于${city}` : `Located in ${city}`);

  if (internationalStudentCount !== null) {
    highlights.push(
      locale === "zh"
        ? "拥有规模可观的国际学生社群"
        : "Large international student community",
    );
  }

  if (strengthTags.length > 2) {
    highlights.push(locale === "zh" ? "学科覆盖面广" : "Broad academic disciplines");
  }

  return highlights.slice(0, 6);
}

function joinLocalizedList(items: string[], locale: Locale) {
  if (items.length === 1) {
    return items[0] ?? "";
  }

  if (locale === "zh") {
    return items.join("、");
  }

  if (items.length === 2) {
    return `${items[0]} and ${items[1]}`;
  }

  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}
