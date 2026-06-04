import type { Locale } from "@/lib/i18n/config";
import type {
  AdmissionOverviewStatus,
  AdmissionStatusSummary,
} from "@/lib/universities/university-admission-summary.types";

import type {
  AdmissionCycleRow,
  AdmissionProcessRow,
  AdmissionRoundRow,
} from "./internal-types";
import { formatShortDate, getStatusRank, normalizeStatus } from "./utils";

export function buildCurrentStatuses(
  cycleRows: AdmissionCycleRow[],
  roundRows: AdmissionRoundRow[],
  processRows: AdmissionProcessRow[],
  referenceDate: Date,
  locale: Locale,
): AdmissionStatusSummary[] {
  const roundsByCycle = new Map<string, AdmissionRoundRow[]>();
  const applicationProcessesByCycle = new Map<string, AdmissionProcessRow[]>();

  for (const round of roundRows) {
    const current = roundsByCycle.get(round.cycleId) ?? [];
    current.push(round);
    roundsByCycle.set(round.cycleId, current);
  }

  for (const process of processRows) {
    if (process.processType !== "online_application") {
      continue;
    }

    const current = applicationProcessesByCycle.get(process.cycleId) ?? [];
    current.push(process);
    applicationProcessesByCycle.set(process.cycleId, current);
  }

  return cycleRows
    .map((cycle) => {
      const rounds = roundsByCycle.get(cycle.cycleId) ?? [];
      const applicationProcesses =
        applicationProcessesByCycle.get(cycle.cycleId) ?? [];
      const resolved = resolveCycleStatus(
        cycle,
        rounds,
        applicationProcesses,
        referenceDate,
        locale,
      );

      return {
        cycleId: cycle.cycleId,
        admissionYear: cycle.admissionYear,
        categorySlug: cycle.categorySlug,
        categoryName: cycle.categoryName,
        cycleLabel: cycle.cycleLabel,
        status: resolved.status,
        opensAt: resolved.opensAt,
        closesAt: resolved.closesAt,
        displayDateText: resolved.displayDateText,
        sortRank: getStatusRank(resolved.status),
        sortDate: resolved.sortDate,
      };
    })
    .sort((left, right) => {
      if (left.sortRank !== right.sortRank) {
        return left.sortRank - right.sortRank;
      }

      if (left.sortDate !== right.sortDate) {
        return left.sortDate - right.sortDate;
      }

      return left.cycleLabel.localeCompare(right.cycleLabel);
    })
    .map((item) => ({
      cycleId: item.cycleId,
      admissionYear: item.admissionYear,
      categorySlug: item.categorySlug,
      categoryName: item.categoryName,
      cycleLabel: item.cycleLabel,
      status: item.status,
      opensAt: item.opensAt,
      closesAt: item.closesAt,
      displayDateText: item.displayDateText,
    }));
}

export function resolveCycleStatus(
  cycle: AdmissionCycleRow,
  rounds: AdmissionRoundRow[],
  applicationProcesses: AdmissionProcessRow[],
  referenceDate: Date,
  locale: Locale,
) {
  if (rounds.length > 0) {
    const resolvedRounds = rounds
      .map((round) =>
        resolveDateStatus(
          round.opensAt,
          round.closesAt,
          referenceDate,
          null,
          locale,
        ),
      )
      .sort((left, right) => {
        if (getStatusRank(left.status) !== getStatusRank(right.status)) {
          return getStatusRank(left.status) - getStatusRank(right.status);
        }

        return left.sortDate - right.sortDate;
      });

    const best = resolvedRounds[0];

    if (best) {
      return best;
    }
  }

  if (applicationProcesses.length > 0) {
    const resolvedProcesses = applicationProcesses
      .map((process) =>
        resolveDateStatus(
          process.startsAt,
          process.endsAt,
          referenceDate,
          null,
          locale,
        ),
      )
      .sort((left, right) => {
        if (getStatusRank(left.status) !== getStatusRank(right.status)) {
          return getStatusRank(left.status) - getStatusRank(right.status);
        }

        return left.sortDate - right.sortDate;
      });

    const best = resolvedProcesses[0];

    if (best) {
      return best;
    }
  }

  return resolveDateStatus(
    cycle.opensAt,
    cycle.closesAt,
    referenceDate,
    null,
    locale,
  );
}

function resolveDateStatus(
  opensAt: string | null,
  closesAt: string | null,
  referenceDate: Date,
  fallbackStatus: string | null,
  locale: Locale,
) {
  const opensDate = opensAt ? new Date(opensAt) : null;
  const closesDate = closesAt ? new Date(closesAt) : null;
  const today = referenceDate.getTime();

  if (opensDate && today < opensDate.getTime()) {
    return {
      status: "upcoming" as const,
      opensAt,
      closesAt,
      displayDateText:
        locale === "zh"
          ? `开放时间 ${formatShortDate(opensDate, locale)}`
          : `Opens ${formatShortDate(opensDate, locale)}`,
      sortDate: opensDate.getTime(),
    };
  }

  if (
    opensDate &&
    closesDate &&
    today >= opensDate.getTime() &&
    today <= closesDate.getTime()
  ) {
    return {
      status: "open" as const,
      opensAt,
      closesAt,
      displayDateText: `${formatShortDate(opensDate, locale)} - ${formatShortDate(closesDate, locale)}`,
      sortDate: closesDate.getTime(),
    };
  }

  if (closesDate && today > closesDate.getTime()) {
    return {
      status: "closed" as const,
      opensAt,
      closesAt,
      displayDateText:
        locale === "zh"
          ? `已截止 ${formatShortDate(closesDate, locale)}`
          : `Closed ${formatShortDate(closesDate, locale)}`,
      sortDate: -closesDate.getTime(),
    };
  }

  if (fallbackStatus) {
    const normalized = normalizeStatus(fallbackStatus);

    if (normalized !== "unknown") {
      return {
        status: normalized,
        opensAt,
        closesAt,
        displayDateText:
          normalized === "open"
            ? locale === "zh"
              ? "当前开放"
              : "Currently open"
            : normalized === "upcoming"
              ? locale === "zh"
                ? "即将开放"
                : "Opening soon"
              : locale === "zh"
                ? "近期已截止"
                : "Recently closed",
        sortDate: Number.MAX_SAFE_INTEGER,
      };
    }
  }

  return {
    status: "unknown" as const,
    opensAt,
    closesAt,
    displayDateText: locale === "zh" ? "待公布" : "Not announced",
    sortDate: Number.MAX_SAFE_INTEGER,
  };
}

export function statusRank(status: AdmissionOverviewStatus) {
  return getStatusRank(status);
}
