import { describe, expect, it } from "vitest";

import {
  compareByPrimaryRanking,
  formatRankingLabel,
  formatRankingRank,
  formatRankingSystem,
  groupRankingsByUniversity,
  parseRankValue,
  pickPrimaryRanking,
} from "@/lib/universities/ranking-utils";
import type { RankingRecord } from "@/lib/university-rankings";

describe("ranking-utils", () => {
  it("formats ranking rank from explicit text and ranges", () => {
    expect(
      formatRankingRank({
        rankFrom: null,
        rankTo: null,
        rankText: "27",
      }),
    ).toBe("#27");

    expect(
      formatRankingRank({
        rankFrom: 12,
        rankTo: 12,
        rankText: null,
      }),
    ).toBe("#12");

    expect(
      formatRankingRank({
        rankFrom: 51,
        rankTo: 75,
        rankText: null,
      }),
    ).toBe("#51-75");
  });

  it("formats ranking system and label", () => {
    expect(formatRankingSystem("qs")).toBe("QS");
    expect(formatRankingLabel("the")).toBe("World University Ranking");
    expect(formatRankingLabel("custom")).toBe("Ranking");
  });

  it("picks the latest and highest-priority ranking as primary", () => {
    const rankings: RankingRecord[] = [
      {
        universityId: "u1",
        system: "the",
        year: 2026,
        rankFrom: 14,
        rankTo: 14,
        rankText: null,
        sourceUrl: null,
      },
      {
        universityId: "u1",
        system: "qs",
        year: 2026,
        rankFrom: 18,
        rankTo: 18,
        rankText: null,
        sourceUrl: null,
      },
      {
        universityId: "u1",
        system: "qs",
        year: 2025,
        rankFrom: 10,
        rankTo: 10,
        rankText: null,
        sourceUrl: null,
      },
    ];

    expect(pickPrimaryRanking(rankings)).toEqual(rankings[1]);
  });

  it("groups records by university and parses rank values", () => {
    const grouped = groupRankingsByUniversity([
      {
        universityId: "u1",
        system: "qs",
        year: 2026,
        rankFrom: 15,
        rankTo: 15,
        rankText: null,
        sourceUrl: null,
      },
      {
        universityId: "u2",
        system: "the",
        year: 2026,
        rankFrom: null,
        rankTo: null,
        rankText: "48",
        sourceUrl: null,
      },
    ]);

    expect(grouped.get("u1")).toHaveLength(1);
    expect(grouped.get("u2")).toHaveLength(1);
    expect(parseRankValue(grouped.get("u2")?.[0])).toBe(48);
    expect(parseRankValue(undefined)).toBe(Number.MAX_SAFE_INTEGER);
  });

  it("sorts entities by primary ranking and falls back to name", () => {
    const left: RankingRecord = {
      universityId: "u1",
      system: "qs",
      year: 2026,
      rankFrom: 12,
      rankTo: 12,
      rankText: null,
      sourceUrl: null,
    };
    const right: RankingRecord = {
      universityId: "u2",
      system: "qs",
      year: 2026,
      rankFrom: 25,
      rankTo: 25,
      rankText: null,
      sourceUrl: null,
    };

    expect(
      compareByPrimaryRanking(
        {
          name: "Alpha University",
          chineseName: "甲大学",
          primaryRankingRecord: right,
        },
        {
          name: "Beta University",
          chineseName: "乙大学",
          primaryRankingRecord: left,
        },
      ),
    ).toBeGreaterThan(0);

    expect(
      compareByPrimaryRanking(
        {
          name: "Alpha University",
          chineseName: "甲大学",
        },
        {
          name: "Beta University",
          chineseName: "乙大学",
        },
      ),
    ).toBeLessThan(0);
  });
});
