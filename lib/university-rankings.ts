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

const systemLabels: Record<string, string> = {
  qs: "Global Ranking",
  the: "World University Ranking",
  arwu: "Academic Ranking of World Universities",
  usnews: "U.S. News Global Ranking",
};

const systemPriority = ["qs", "the", "arwu", "usnews"];

export function formatRankingRank(record: {
  rankFrom: number | null;
  rankTo: number | null;
  rankText: string | null;
}) {
  if (record.rankText && record.rankText.trim().length > 0) {
    return `#${record.rankText.trim()}`;
  }

  if (record.rankFrom !== null && record.rankTo !== null) {
    return record.rankFrom === record.rankTo
      ? `#${record.rankFrom}`
      : `#${record.rankFrom}-${record.rankTo}`;
  }

  if (record.rankFrom !== null) {
    return `#${record.rankFrom}`;
  }

  return "Unranked";
}

export function formatRankingSystem(system: string) {
  return system.toUpperCase();
}

export function formatRankingLabel(system: string) {
  return systemLabels[system.toLowerCase()] ?? "Ranking";
}

export function toUniversityRankingView(
  record: RankingRecord,
): UniversityRankingView {
  return {
    system: formatRankingSystem(record.system),
    year: record.year,
    rank: formatRankingRank(record),
    label: formatRankingLabel(record.system),
    sourceUrl: record.sourceUrl,
  };
}

export function pickPrimaryRanking(records: RankingRecord[]) {
  return [...records].sort((left, right) => {
    if (left.year !== right.year) {
      return right.year - left.year;
    }

    const leftPriority = systemPriority.indexOf(left.system.toLowerCase());
    const rightPriority = systemPriority.indexOf(right.system.toLowerCase());

    return (
      (leftPriority === -1 ? Number.MAX_SAFE_INTEGER : leftPriority) -
      (rightPriority === -1 ? Number.MAX_SAFE_INTEGER : rightPriority)
    );
  })[0];
}

export function parseRankValue(record: RankingRecord | undefined) {
  if (!record) {
    return Number.MAX_SAFE_INTEGER;
  }

  if (record.rankFrom !== null) {
    return record.rankFrom;
  }

  if (record.rankText) {
    const parsed = Number.parseInt(record.rankText, 10);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return Number.MAX_SAFE_INTEGER;
}

export function groupRankingsByUniversity(records: RankingRecord[]) {
  const rankingsByUniversity = new Map<string, RankingRecord[]>();

  for (const ranking of records) {
    const current = rankingsByUniversity.get(ranking.universityId) ?? [];
    current.push(ranking);
    rankingsByUniversity.set(ranking.universityId, current);
  }

  return rankingsByUniversity;
}

export function compareByPrimaryRanking<T extends {
  name: string | null;
  chineseName: string;
  primaryRankingRecord?: RankingRecord;
}>(left: T, right: T) {
  const leftRankValue = parseRankValue(left.primaryRankingRecord);
  const rightRankValue = parseRankValue(right.primaryRankingRecord);

  if (leftRankValue !== rightRankValue) {
    return leftRankValue - rightRankValue;
  }

  return (left.name ?? left.chineseName).localeCompare(
    right.name ?? right.chineseName,
  );
}
