import { inArray, sql, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { university_rankings } from "@/lib/db/schema";
import type { RankingRecord } from "@/lib/university-rankings";

export async function fetchUniversityRankingsByUniversityIds(
  universityIds: string[],
): Promise<RankingRecord[]> {
  if (universityIds.length === 0) {
    return [];
  }

  return db
    .select({
      universityId: university_rankings.university_id,
      system: university_rankings.system,
      year: university_rankings.year,
      rankFrom: university_rankings.rank_from,
      rankTo: university_rankings.rank_to,
      rankText: university_rankings.rank_text,
      sourceUrl: sql<string | null>`null`,
    })
    .from(university_rankings)
    .where(inArray(university_rankings.university_id, universityIds));
}

export async function fetchUniversityRankingsByUniversityId(
  universityId: string,
): Promise<RankingRecord[]> {
  return db
    .select({
      universityId: university_rankings.university_id,
      system: university_rankings.system,
      year: university_rankings.year,
      rankFrom: university_rankings.rank_from,
      rankTo: university_rankings.rank_to,
      rankText: university_rankings.rank_text,
      sourceUrl: sql<string | null>`null`,
    })
    .from(university_rankings)
    .where(eq(university_rankings.university_id, universityId));
}
