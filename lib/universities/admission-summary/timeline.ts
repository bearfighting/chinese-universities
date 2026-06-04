import type { Locale } from "@/lib/i18n/config";
import type {
  AdmissionTimelineGroup,
  AdmissionTimelineSummary,
} from "@/lib/universities/university-admission-summary.types";

import type {
  AdmissionCycleRow,
  AdmissionProcessRow,
  AdmissionRoundRow,
} from "./internal-types";
import { formatShortDate, getStatusRank } from "./utils";
import { resolveCycleStatus } from "./statuses";

export function buildAdmissionTimeline(
  cycleRows: AdmissionCycleRow[],
  roundRows: AdmissionRoundRow[],
  processRows: AdmissionProcessRow[],
  referenceDate: Date,
  locale: Locale,
): AdmissionTimelineSummary | null {
  const roundsByCycle = new Map<string, AdmissionRoundRow[]>();
  const processesByCycle = new Map<string, AdmissionProcessRow[]>();

  for (const round of roundRows) {
    const current = roundsByCycle.get(round.cycleId) ?? [];
    current.push(round);
    roundsByCycle.set(round.cycleId, current);
  }

  for (const process of processRows) {
    const current = processesByCycle.get(process.cycleId) ?? [];
    current.push(process);
    processesByCycle.set(process.cycleId, current);
  }

  const candidateCycles = cycleRows
    .filter(
      (cycle) =>
        (processesByCycle.get(cycle.cycleId)?.length ?? 0) > 0 ||
        (roundsByCycle.get(cycle.cycleId)?.length ?? 0) > 0,
    )
    .map((cycle) => {
      const processes = processesByCycle.get(cycle.cycleId) ?? [];
      const rounds = roundsByCycle.get(cycle.cycleId) ?? [];
      const resolvedStatus = resolveCycleStatus(
        cycle,
        rounds,
        processes.filter((process) => process.processType === "online_application"),
        referenceDate,
        locale,
      );

      const datedProcessCount = processes.filter(
        (process) =>
          process.startsAt !== null ||
          process.endsAt !== null ||
          (process.dateNote?.trim().length ?? 0) > 0,
      ).length;

      const preciseDateCount = processes.filter(
        (process) => process.startsAt !== null || process.endsAt !== null,
      ).length;

      return {
        cycle,
        processes,
        rounds,
        statusRank: getStatusRank(resolvedStatus.status),
        datedProcessCount,
        preciseDateCount,
      };
    })
    .sort((left, right) => {
      if (left.statusRank !== right.statusRank) {
        return left.statusRank - right.statusRank;
      }

      if (left.preciseDateCount !== right.preciseDateCount) {
        return right.preciseDateCount - left.preciseDateCount;
      }

      if (left.datedProcessCount !== right.datedProcessCount) {
        return right.datedProcessCount - left.datedProcessCount;
      }

      if (left.cycle.admissionYear !== right.cycle.admissionYear) {
        return right.cycle.admissionYear - left.cycle.admissionYear;
      }

      return left.cycle.cycleLabel.localeCompare(right.cycle.cycleLabel);
    });

  const groups: AdmissionTimelineGroup[] = candidateCycles
    .map(({ cycle, processes, rounds }) => {
      const processTimelineItems = buildProcessTimelineItems(
        cycle,
        processes,
        referenceDate,
        locale,
      );

      const items =
        processTimelineItems.length > 0
          ? processTimelineItems
          : buildRoundTimelineItems(cycle, rounds, locale);

      if (items.length === 0) {
        return null;
      }

      return {
        cycleId: cycle.cycleId,
        cycleLabel: cycle.cycleLabel,
        admissionYear: cycle.admissionYear,
        items,
      };
    })
    .filter((group): group is AdmissionTimelineGroup => group !== null);

  if (groups.length === 0) {
    return null;
  }

  return {
    groups,
  };
}

function buildProcessTimelineItems(
  cycle: AdmissionCycleRow,
  processRows: AdmissionProcessRow[],
  referenceDate: Date,
  locale: Locale,
) {
  if (processRows.length === 0) {
    return [];
  }

  const grouped = new Map<string, AdmissionProcessRow[]>();

  for (const row of processRows) {
    const key = `${row.stageOrder}:${row.processType}:${row.title}`;
    const current = grouped.get(key) ?? [];
    current.push(row);
    grouped.set(key, current);
  }

  return [...grouped.values()]
    .map((rows) => pickBestProcessRow(rows, referenceDate))
    .sort((left, right) => left.stageOrder - right.stageOrder)
    .slice(0, 6)
    .map((row) => ({
      cycleId: cycle.cycleId,
      cycleLabel: cycle.cycleLabel,
      title: row.title?.trim() || getFallbackProcessTitle(row.processType, locale),
      dateLabel: getTimelineDateLabel(
        row.startsAt,
        row.endsAt,
        row.dateNote,
        locale,
      ),
      description: row.description?.trim() || null,
    }));
}

function pickBestProcessRow(
  rows: AdmissionProcessRow[],
  referenceDate: Date,
) {
  const now = referenceDate.getTime();

  return [...rows].sort((left, right) => {
    const leftScore = getProcessRowTimingScore(left, now);
    const rightScore = getProcessRowTimingScore(right, now);

    if (leftScore.rank !== rightScore.rank) {
      return leftScore.rank - rightScore.rank;
    }

    if (leftScore.distance !== rightScore.distance) {
      return leftScore.distance - rightScore.distance;
    }

    return left.stageOrder - right.stageOrder;
  })[0]!;
}

function getFallbackProcessTitle(processType: string, locale: Locale) {
  const labels: Record<string, { en: string; zh: string }> = {
    online_application: {
      en: "Online Application",
      zh: "在线申请",
    },
    application_fee: {
      en: "Application Fee",
      zh: "申请费",
    },
    material_review: {
      en: "Document Review",
      zh: "材料审核",
    },
    interview: {
      en: "Interview",
      zh: "面试",
    },
    exam: {
      en: "Examination",
      zh: "考试",
    },
    admission_result: {
      en: "Admission Result",
      zh: "录取结果",
    },
  };

  const label = labels[processType];

  if (label) {
    return locale === "zh" ? label.zh : label.en;
  }

  return locale === "zh" ? "申请流程" : "Admission Step";
}

function getProcessRowTimingScore(row: AdmissionProcessRow, now: number) {
  const start = row.startsAt ? new Date(row.startsAt).getTime() : null;
  const end = row.endsAt ? new Date(row.endsAt).getTime() : null;

  if (start !== null && end !== null && start <= now && now <= end) {
    return { rank: 0, distance: end - now };
  }

  if (start !== null && start > now) {
    return { rank: 1, distance: start - now };
  }

  if (end !== null && end > now) {
    return { rank: 2, distance: end - now };
  }

  if (end !== null) {
    return { rank: 3, distance: now - end };
  }

  if (start !== null) {
    return { rank: 4, distance: now - start };
  }

  return { rank: 5, distance: Number.MAX_SAFE_INTEGER };
}

function buildRoundTimelineItems(
  cycle: AdmissionCycleRow,
  roundRows: AdmissionRoundRow[],
  locale: Locale,
) {
  return roundRows
    .flatMap((round) => {
      const items = [];

      if (round.opensAt) {
        items.push({
          cycleId: cycle.cycleId,
          cycleLabel: cycle.cycleLabel,
          title: locale === "zh" ? "申请开放" : "Applications Open",
          dateLabel: getTimelineDateLabel(round.opensAt, null, null, locale),
          description: null,
        });
      }

      if (round.closesAt) {
        items.push({
          cycleId: cycle.cycleId,
          cycleLabel: cycle.cycleLabel,
          title: locale === "zh" ? "申请截止" : "Applications Close",
          dateLabel: getTimelineDateLabel(null, round.closesAt, null, locale),
          description: null,
        });
      }

      return items;
    })
    .sort((left, right) => (left.dateLabel ?? "").localeCompare(right.dateLabel ?? ""))
    .slice(0, 6);
}

function getTimelineDateLabel(
  startsAt: string | null,
  endsAt: string | null,
  note: string | null,
  locale: Locale,
): string | null {
  if (startsAt && endsAt) {
    return `${formatShortDate(new Date(startsAt), locale)} - ${formatShortDate(new Date(endsAt), locale)}`;
  }

  if (startsAt) {
    return formatShortDate(new Date(startsAt), locale);
  }

  if (endsAt) {
    return locale === "zh"
      ? `截至 ${formatShortDate(new Date(endsAt), locale)}`
      : `By ${formatShortDate(new Date(endsAt), locale)}`;
  }

  const noteLabel = extractTimelineDateFromNote(note, locale);

  if (noteLabel) {
    return noteLabel;
  }

  return null;
}

function extractTimelineDateFromNote(note: string | null, locale: Locale) {
  if (!note) {
    return null;
  }

  const normalized = note.trim();
  const chineseMatch = normalized.match(
    /\d{4}年\d{1,2}月(?:上旬|中旬|下旬|底)?|\d{1,2}月(?:上旬|中旬|下旬|底)?/,
  );

  if (chineseMatch?.[0]) {
    return locale === "zh"
      ? chineseMatch[0]
      : convertChineseDateLabelToEnglish(chineseMatch[0]);
  }

  const englishMatch = normalized.match(
    /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:\s+\d{4})?/i,
  );

  return englishMatch?.[0] ?? null;
}

function convertChineseDateLabelToEnglish(value: string) {
  const monthMap: Record<string, string> = {
    "1": "Jan",
    "2": "Feb",
    "3": "Mar",
    "4": "Apr",
    "5": "May",
    "6": "Jun",
    "7": "Jul",
    "8": "Aug",
    "9": "Sep",
    "10": "Oct",
    "11": "Nov",
    "12": "Dec",
  };

  const match = value.match(/(?:(\d{4})年)?(\d{1,2})月(上旬|中旬|下旬|底)?/);

  if (!match) {
    return value;
  }

  const [, year, month, period] = match;
  const monthLabel = monthMap[month] ?? month;
  const periodLabel =
    period === "上旬"
      ? "early"
      : period === "中旬"
        ? "mid"
        : period === "下旬"
          ? "late"
          : period === "底"
            ? "late"
            : null;

  if (year && periodLabel) {
    return `${periodLabel} ${monthLabel} ${year}`;
  }

  if (year) {
    return `${monthLabel} ${year}`;
  }

  if (periodLabel) {
    return `${periodLabel} ${monthLabel}`;
  }

  return monthLabel;
}
