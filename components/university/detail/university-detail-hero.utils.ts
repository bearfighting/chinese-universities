import type { Locale } from "@/lib/i18n/config";

const universityHeroImages: Record<string, string> = {
  "peking-university": "/university-views/peking-university.jpg",
  "tsinghua-university": "/university-views/tsinghua-university.png",
  "fudan-university": "/university-views/fudan-university.jpg",
  "shanghai-jiao-tong-university":
    "/university-views/shanghai-jiao-tong-university.jpeg",
  "zhejiang-university": "/university-views/zhejiang-university.jpg",
  "university-science-technology-china":
    "/university-views/university-science-technology-china.jpg",
  "nanjing-university": "/university-views/nanjing-university.jpg",
  "harbin-institute-of-technology":
    "/university-views/harbin-institute-of-technology.webp",
  "xian-jiaotong-university": "/university-views/xian-jiaotong-university.webp",
};

export function getUniversityLogoPath(slug: string) {
  return `/${slug}.png`;
}

export function getUniversityHeroImagePath(slug: string) {
  return universityHeroImages[slug] ?? null;
}

export function formatCount(value: number | null, locale: Locale) {
  if (value === null) {
    return locale === "zh" ? "待补充" : "To be added";
  }

  return `${new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US").format(value)}+`;
}

export function formatClassificationTag(tag: string, locale: Locale) {
  const normalized = tag.toLowerCase();

  if (normalized === "c9 league") {
    return "C9";
  }

  if (normalized === "project 985") {
    return "985";
  }

  if (normalized === "project 211") {
    return "211";
  }

  if (normalized === "double first-class initiative") {
    return locale === "zh" ? "双一流" : "Double First-Class";
  }

  return tag;
}

export function formatMotto(motto: string, locale: Locale) {
  if (locale === "zh") {
    return motto.replace(/[、，,]\s*/g, " · ");
  }

  return motto.replace(/;\s*/g, " · ");
}
