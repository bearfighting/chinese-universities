import type { UniversityRankingView } from "@/lib/university-rankings";
import type { UniversityAdmissionSummary } from "@/lib/universities/university-admission-summary.types";

export type UniversityDetailHeroData = {
  id: string;
  slug: string;
  englishName: string;
  chineseName: string;
  mottoZh: string | null;
  mottoEn: string | null;
  city: string;
  establishedYear: number | null;
  studentCount: number | null;
  internationalStudentCount: number | null;
  website: string | null;
  summary: string;
  strengths: string[];
  rankings: UniversityRankingView[];
  classifications: string[];
};

export type UniversityAboutSectionBlock = {
  title: string;
  content: string;
};

export type UniversityAboutSectionData = {
  title: string;
  quickHighlightsTitle: string;
  quickHighlights: string[];
  sections: UniversityAboutSectionBlock[];
};

export type UniversityDetailPageData = {
  hero: UniversityDetailHeroData;
  about: UniversityAboutSectionData;
  admissionSummary: UniversityAdmissionSummary;
};
