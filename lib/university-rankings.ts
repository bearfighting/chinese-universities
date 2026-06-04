export type UniversityRankingView = {
  system: string;
  year: number;
  rank: string;
  label: string;
  sourceUrl: string | null;
};

export type RankingRecord = {
  universityId: string;
  system: string;
  year: number;
  rankFrom: number | null;
  rankTo: number | null;
  rankText: string | null;
  sourceUrl: string | null;
};
