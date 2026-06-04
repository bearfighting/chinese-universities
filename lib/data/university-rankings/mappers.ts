import {
  type RankingRecord,
  type UniversityRankingView,
} from "@/lib/university-rankings";
import {
  compareByPrimaryRanking,
  formatRankingLabel,
  formatRankingRank,
  formatRankingSystem,
  groupRankingsByUniversity,
  pickPrimaryRanking,
} from "@/lib/universities/ranking-utils";

type RankedEntity = {
  id: string;
  name: string | null;
  chineseName: string;
};

export function mapPrimaryRankingsByUniversity(records: RankingRecord[]) {
  const rankingsByUniversity = groupRankingsByUniversity(records);

  return new Map(
    [...rankingsByUniversity.entries()].map(([universityId, universityRecords]) => [
      universityId,
      pickPrimaryRanking(universityRecords) ?? null,
    ]),
  );
}

export function mapUniversityRankingViews(
  records: RankingRecord[],
): UniversityRankingView[] {
  return records.map(toUniversityRankingView);
}

export function sortEntitiesByPrimaryRanking<T extends RankedEntity>(
  entities: Array<
    T & {
      primaryRankingRecord?: RankingRecord | null;
      primaryRanking: UniversityRankingView | null;
    }
  >,
) {
  return [...entities].sort((left, right) =>
    compareByPrimaryRanking(
      {
        ...left,
        primaryRankingRecord: left.primaryRankingRecord ?? undefined,
      },
      {
        ...right,
        primaryRankingRecord: right.primaryRankingRecord ?? undefined,
      },
    ),
  );
}

export function attachPrimaryRankings<T extends RankedEntity>(
  entities: T[],
  rankingRecords: RankingRecord[],
) {
  const primaryRankingsByUniversity =
    mapPrimaryRankingsByUniversity(rankingRecords);

  return entities.map((entity) => {
    const primaryRankingRecord =
      primaryRankingsByUniversity.get(entity.id) ?? null;

    return {
      ...entity,
      primaryRankingRecord,
      primaryRanking: primaryRankingRecord
        ? toUniversityRankingView(primaryRankingRecord)
        : null,
    };
  });
}

function toUniversityRankingView(record: RankingRecord): UniversityRankingView {
  return {
    system: formatRankingSystem(record.system),
    year: record.year,
    rank: formatRankingRank(record),
    label: formatRankingLabel(record.system),
    sourceUrl: record.sourceUrl,
  };
}
