import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  admission_categories,
  admission_cycles,
  admission_processes,
  admission_requirement_types,
  admission_requirements,
  admission_rounds,
  universities,
} from "@/lib/db/schema";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import type {
  AdmissionProgramSummary,
  AdmissionRequirementSnapshot,
  AdmissionRequirementSummary,
  AdmissionStatusSummary,
  AdmissionTimelineGroup,
  AdmissionTimelineSummary,
  AdmissionTrackGroup,
  AdmissionOverviewStatus,
  UniversityAdmissionSummary,
} from "@/lib/universities/university-admission-summary.types";

const requirementTypePriority: Record<string, number> = {
  language_requirement: 100,
  exam_requirement: 95,
  academic_requirement: 90,
  age_requirement: 85,
  nationality_requirement: 80,
  residency_requirement: 75,
  interview_requirement: 70,
  education_requirement: 60,
  identity_requirement: 20,
  financial_requirement: 15,
  health_requirement: 10,
  conduct_requirement: 10,
  other_requirement: 0,
};

const keyRequirementTypes = new Set([
  "language_requirement",
  "exam_requirement",
  "academic_requirement",
  "age_requirement",
  "nationality_requirement",
  "residency_requirement",
  "interview_requirement",
]);

const generalRequirementTypes = new Set([
  "identity_requirement",
  "education_requirement",
  "health_requirement",
  "conduct_requirement",
  "financial_requirement",
]);

const preferredRequirementTypeSlugs = [
  "identity_requirement",
  "education_requirement",
  "language_requirement",
  "health_requirement",
  "conduct_requirement",
] as const;

const requirementSummaryCopy: Record<
  (typeof preferredRequirementTypeSlugs)[number],
  { en: string; zh: string }
> = {
  identity_requirement: {
    en: "Non-Chinese citizen with a valid passport",
    zh: "非中国籍申请人并持有有效护照",
  },
  education_requirement: {
    en: "Required previous academic qualification",
    zh: "具备相应前置学历要求",
  },
  language_requirement: {
    en: "Chinese or English language proficiency required",
    zh: "需满足中文或英文语言能力要求",
  },
  health_requirement: {
    en: "Good physical and mental health",
    zh: "身心健康",
  },
  conduct_requirement: {
    en: "Good conduct and compliance with laws",
    zh: "品行良好并遵守法律法规",
  },
};

type AdmissionCycleRow = {
  cycleId: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  cycleSlug: string;
  cycleLabel: string;
  admissionYear: number;
  intakeTerm: string | null;
  opensAt: string | null;
  closesAt: string | null;
  cycleStatus: string | null;
};

type AdmissionRoundRow = {
  cycleId: string;
  opensAt: string | null;
  closesAt: string | null;
  roundStatus: string;
};

type RequirementRow = {
  requirementId: string;
  typeSlug: string;
  typeName: string;
  title: string | null;
  content: string | null;
  priority: number | null;
  displayOrder: number | null;
  summaryPriority: number;
};

type AdmissionProcessRow = {
  cycleId: string;
  stageOrder: number;
  processType: string;
  title: string;
  description: string | null;
  dateNote: string | null;
  startsAt: string | null;
  endsAt: string | null;
};

export async function getUniversityAdmissionSummary(
  slug: string,
  locale: Locale = defaultLocale,
  referenceDate = new Date(),
): Promise<UniversityAdmissionSummary> {
  const universityRows = await db
    .select({
      id: universities.id,
    })
    .from(universities)
    .where(eq(universities.slug, slug))
    .limit(1);

  const university = universityRows[0];

  if (!university) {
    return emptyAdmissionSummary();
  }

  const cycleRows = await db
    .select({
      cycleId: admission_cycles.id,
      categoryId: admission_categories.id,
      categorySlug: admission_categories.slug,
      categoryName:
        locale === "zh" ? admission_categories.name_zh : admission_categories.name_en,
      cycleSlug: admission_cycles.cycle_slug,
      cycleLabel:
        locale === "zh"
          ? admission_cycles.cycle_label_zh
          : admission_cycles.cycle_label_en,
      admissionYear: admission_cycles.admission_year,
      intakeTerm: admission_cycles.intake_term,
      opensAt: admission_cycles.opens_at,
      closesAt: admission_cycles.closes_at,
      cycleStatus: admission_cycles.cycle_status,
    })
    .from(admission_cycles)
    .innerJoin(
      admission_categories,
      eq(admission_cycles.admission_category_id, admission_categories.id),
    )
    .where(eq(admission_cycles.university_id, university.id))
    .orderBy(
      asc(admission_categories.display_order),
      asc(admission_categories.name_en),
      desc(admission_cycles.admission_year),
      asc(admission_cycles.cycle_label_en),
    );

  const cycleIds = cycleRows.map((row) => row.cycleId);

  const [categoryRows, roundRows, processRows, requirementRows] = await Promise.all([
    db
      .select({
        categoryId: admission_categories.id,
        categorySlug: admission_categories.slug,
        categoryName:
          locale === "zh"
            ? admission_categories.name_zh
            : admission_categories.name_en,
      })
      .from(admission_categories)
      .where(eq(admission_categories.university_id, university.id))
      .orderBy(
        asc(admission_categories.display_order),
        asc(admission_categories.name_en),
      ),
    cycleIds.length > 0
      ? db
          .select({
            cycleId: admission_rounds.admission_cycle_id,
            opensAt: admission_rounds.application_opens_at,
            closesAt: admission_rounds.application_closes_at,
            roundStatus: admission_rounds.round_status,
          })
          .from(admission_rounds)
          .where(inArray(admission_rounds.admission_cycle_id, cycleIds))
          .orderBy(
            asc(admission_rounds.admission_cycle_id),
            asc(admission_rounds.round_order),
          )
      : Promise.resolve([] as AdmissionRoundRow[]),
    cycleIds.length > 0
      ? db
          .select({
            cycleId: admission_processes.admission_cycle_id,
            stageOrder: admission_processes.stage_order,
            processType: admission_processes.process_type,
            title:
              locale === "zh"
                ? admission_processes.title_zh
                : admission_processes.title_en,
            description:
              locale === "zh"
                ? admission_processes.description_zh
                : admission_processes.description_en,
            dateNote: admission_processes.date_note,
            startsAt: admission_processes.starts_at,
            endsAt: admission_processes.ends_at,
          })
          .from(admission_processes)
          .where(inArray(admission_processes.admission_cycle_id, cycleIds))
          .orderBy(
            asc(admission_processes.admission_cycle_id),
            asc(admission_processes.stage_order),
          )
      : Promise.resolve([] as AdmissionProcessRow[]),
    cycleIds.length > 0
      ? db
          .select({
            requirementId: admission_requirements.id,
            typeSlug: admission_requirement_types.slug,
            typeName:
              locale === "zh"
                ? admission_requirement_types.name_zh
                : admission_requirement_types.name_en,
            title:
              locale === "zh"
                ? admission_requirements.title_zh
                : admission_requirements.title_en,
            content:
              locale === "zh"
                ? admission_requirements.content_zh
                : admission_requirements.content_en,
            priority: admission_requirements.priority,
            displayOrder: admission_requirements.display_order,
            summaryPriority: sql<number>`case
              when ${admission_requirement_types.slug} = 'language_requirement' then 100
              when ${admission_requirement_types.slug} = 'exam_requirement' then 95
              when ${admission_requirement_types.slug} = 'academic_requirement' then 90
              when ${admission_requirement_types.slug} = 'age_requirement' then 85
              when ${admission_requirement_types.slug} = 'nationality_requirement' then 80
              when ${admission_requirement_types.slug} = 'residency_requirement' then 75
              when ${admission_requirement_types.slug} = 'interview_requirement' then 70
              when ${admission_requirement_types.slug} = 'education_requirement' then 60
              when ${admission_requirement_types.slug} = 'identity_requirement' then 20
              when ${admission_requirement_types.slug} = 'financial_requirement' then 15
              when ${admission_requirement_types.slug} = 'health_requirement' then 10
              when ${admission_requirement_types.slug} = 'conduct_requirement' then 10
              else 0
            end`,
          })
          .from(admission_requirements)
          .innerJoin(
            admission_requirement_types,
            eq(
              admission_requirements.requirement_type_id,
              admission_requirement_types.id,
            ),
          )
          .where(
            and(
              inArray(admission_requirements.admission_cycle_id, cycleIds),
              eq(admission_requirements.rule_effect, "required"),
            ),
          )
          .orderBy(
            desc(sql`case
              when ${admission_requirement_types.slug} = 'language_requirement' then 100
              when ${admission_requirement_types.slug} = 'exam_requirement' then 95
              when ${admission_requirement_types.slug} = 'academic_requirement' then 90
              when ${admission_requirement_types.slug} = 'age_requirement' then 85
              when ${admission_requirement_types.slug} = 'nationality_requirement' then 80
              when ${admission_requirement_types.slug} = 'residency_requirement' then 75
              when ${admission_requirement_types.slug} = 'interview_requirement' then 70
              when ${admission_requirement_types.slug} = 'education_requirement' then 60
              when ${admission_requirement_types.slug} = 'identity_requirement' then 20
              when ${admission_requirement_types.slug} = 'financial_requirement' then 15
              when ${admission_requirement_types.slug} = 'health_requirement' then 10
              when ${admission_requirement_types.slug} = 'conduct_requirement' then 10
              else 0
            end`),
            sql`${admission_requirements.display_order} asc nulls last`,
            asc(admission_requirement_types.slug),
          )
      : Promise.resolve([] as RequirementRow[]),
  ]);

  const availablePrograms = buildAvailablePrograms(cycleRows);
  const admissionTracks = buildAdmissionTracks(cycleRows);
  const currentStatuses = buildCurrentStatuses(
    cycleRows,
    roundRows,
    processRows,
    referenceDate,
    locale,
  );
  const timeline = buildAdmissionTimeline(
    cycleRows,
    roundRows,
    processRows,
    referenceDate,
    locale,
  );
  const requirements = buildRequirementSnapshot(requirementRows, locale);

  const hasAdmissions = categoryRows.length > 0;

  return {
    hasAdmissions,
    hasPrograms: availablePrograms.length > 0,
    hasTracks: admissionTracks.length > 0,
    hasStatuses: currentStatuses.length > 0,
    hasTimeline: timeline !== null && timeline.groups.length > 0,
    hasRequirements:
      requirements.keyRequirements.length > 0 ||
      requirements.generalRequirements.length > 0,
    availablePrograms,
    admissionTracks,
    currentStatuses,
    timeline,
    requirements,
  };
}

function buildAvailablePrograms(
  cycleRows: AdmissionCycleRow[],
): AdmissionProgramSummary[] {
  const programsByCategory = new Map<string, AdmissionProgramSummary>();

  for (const row of cycleRows) {
    const current = programsByCategory.get(row.categoryId);

    if (current) {
      current.trackCount += 1;
      continue;
    }

    programsByCategory.set(row.categoryId, {
      categoryId: row.categoryId,
      categorySlug: row.categorySlug,
      name: row.categoryName,
      trackCount: 1,
    });
  }

  return [...programsByCategory.values()];
}

function buildAdmissionTracks(cycleRows: AdmissionCycleRow[]): AdmissionTrackGroup[] {
  const groups = new Map<string, AdmissionTrackGroup>();

  for (const row of cycleRows) {
    const current = groups.get(row.categoryId);

    if (current) {
      current.cycles.push({
        cycleId: row.cycleId,
        cycleSlug: row.cycleSlug,
        cycleLabel: row.cycleLabel,
        admissionYear: row.admissionYear,
        intakeTerm: row.intakeTerm,
      });
      continue;
    }

    groups.set(row.categoryId, {
      categoryId: row.categoryId,
      categorySlug: row.categorySlug,
      categoryName: row.categoryName,
      cycles: [
        {
          cycleId: row.cycleId,
          cycleSlug: row.cycleSlug,
          cycleLabel: row.cycleLabel,
          admissionYear: row.admissionYear,
          intakeTerm: row.intakeTerm,
        },
      ],
    });
  }

  return [...groups.values()];
}

function buildCurrentStatuses(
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

  const statuses = cycleRows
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
      categorySlug: item.categorySlug,
      categoryName: item.categoryName,
      cycleLabel: item.cycleLabel,
      status: item.status,
      opensAt: item.opensAt,
      closesAt: item.closesAt,
      displayDateText: item.displayDateText,
    }));

  return statuses;
}

function resolveCycleStatus(
  cycle: AdmissionCycleRow,
  rounds: AdmissionRoundRow[],
  applicationProcesses: AdmissionProcessRow[],
  referenceDate: Date,
  locale: Locale,
) {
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

  if (rounds.length > 0) {
    const resolvedRounds = rounds
      .map((round) =>
        resolveDateStatus(
          round.opensAt,
          round.closesAt,
          referenceDate,
          round.roundStatus,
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

  return resolveDateStatus(
    cycle.opensAt,
    cycle.closesAt,
    referenceDate,
    cycle.cycleStatus,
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

function buildRequirementSnapshot(
  requirementRows: RequirementRow[],
  locale: Locale,
): AdmissionRequirementSnapshot {
  if (requirementRows.length === 0) {
    return {
      keyRequirements: [],
      generalRequirements: [],
    };
  }

  const byType = new Map<string, RequirementRow>();

  for (const row of requirementRows) {
    if (!byType.has(row.typeSlug)) {
      byType.set(row.typeSlug, row);
    }
  }

  const toSummary = (row: RequirementRow): AdmissionRequirementSummary => ({
    typeSlug: row.typeSlug,
    typeName: row.typeName,
    summary: getRequirementSummaryText(row, locale),
    fullText: getRequirementFullText(row, locale),
  });

  const keyRequirements = dedupeRequirementSummaries(
    requirementRows
    .filter((row) => keyRequirementTypes.has(row.typeSlug))
    .sort(compareRequirements)
    .slice(0, 5)
    .map(toSummary),
  );

  const generalRequirements = dedupeRequirementSummaries(
    preferredRequirementTypeSlugs
      .map((slug) => byType.get(slug))
      .filter((row): row is RequirementRow => row !== undefined)
      .filter((row) => isGeneralRequirement(row))
      .map(toSummary),
  );

  if (keyRequirements.length === 0) {
    return {
      keyRequirements: dedupeRequirementSummaries(
        [...byType.values()]
          .filter(
            (row) =>
              isGeneralRequirement(row) || keyRequirementTypes.has(row.typeSlug),
          )
          .sort(compareRequirements)
          .slice(0, 5)
          .map(toSummary),
      ),
      generalRequirements,
    };
  }

  return {
    keyRequirements,
    generalRequirements,
  };
}

function buildAdmissionTimeline(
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
          (process.note?.trim().length ?? 0) > 0,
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
      title: row.title,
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
    .sort((left, right) => left.dateLabel.localeCompare(right.dateLabel))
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

function dedupeRequirementSummaries(
  requirements: AdmissionRequirementSummary[],
) {
  const seen = new Set<string>();

  return requirements.filter((requirement) => {
    const key = `${requirement.typeSlug}:${requirement.summary.trim().toLowerCase()}`;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function getRequirementSummaryText(row: RequirementRow, locale: Locale) {
  if (row.content && row.content.trim().length > 0) {
    return formatRequirementPreview(row.content, locale);
  }

  if (row.title && row.title.trim().length > 0) {
    return formatRequirementPreview(row.title, locale);
  }

  if (row.typeSlug in requirementSummaryCopy) {
    const copy =
      requirementSummaryCopy[
        row.typeSlug as keyof typeof requirementSummaryCopy
      ];

    return locale === "zh" ? copy.zh : copy.en;
  }

  return row.typeName;
}

function getRequirementFullText(row: RequirementRow, locale: Locale) {
  if (row.content && row.content.trim().length > 0) {
    return row.content.trim();
  }

  if (row.title && row.title.trim().length > 0) {
    return row.title.trim();
  }

  if (row.typeSlug in requirementSummaryCopy) {
    const copy =
      requirementSummaryCopy[
        row.typeSlug as keyof typeof requirementSummaryCopy
      ];

    return locale === "zh" ? copy.zh : copy.en;
  }

  return row.typeName;
}

function formatRequirementPreview(value: string, locale: Locale) {
  const firstLine = value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);

  const normalized = firstLine ?? value.trim();
  const maxLength = locale === "zh" ? 36 : 88;

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength).trimEnd()}...`;
}

function compareRequirements(left: RequirementRow, right: RequirementRow) {
  const leftPriority = left.summaryPriority ?? requirementTypePriority[left.typeSlug] ?? 0;
  const rightPriority =
    right.summaryPriority ?? requirementTypePriority[right.typeSlug] ?? 0;

  if (leftPriority !== rightPriority) {
    return rightPriority - leftPriority;
  }

  const leftOrder = left.displayOrder ?? Number.MAX_SAFE_INTEGER;
  const rightOrder = right.displayOrder ?? Number.MAX_SAFE_INTEGER;

  if (leftOrder !== rightOrder) {
    return leftOrder - rightOrder;
  }

  return left.typeSlug.localeCompare(right.typeSlug);
}

function isGeneralRequirement(row: RequirementRow) {
  if (!generalRequirementTypes.has(row.typeSlug)) {
    return false;
  }

  if (row.typeSlug !== "financial_requirement") {
    return true;
  }

  const combined = `${row.title ?? ""} ${row.content ?? ""}`.toLowerCase();

  return (
    combined.includes("financial support") ||
    combined.includes("bank") ||
    combined.includes("fund") ||
    combined.includes("资助") ||
    combined.includes("资金") ||
    combined.includes("存款")
  );
}

function getStatusRank(status: AdmissionOverviewStatus) {
  if (status === "open") return 0;
  if (status === "upcoming") return 1;
  if (status === "closed") return 2;
  return 3;
}

function normalizeStatus(status: string): AdmissionOverviewStatus {
  if (status === "open" || status === "upcoming" || status === "closed") {
    return status;
  }

  return "unknown";
}

function formatShortDate(value: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

function emptyAdmissionSummary(): UniversityAdmissionSummary {
  return {
    hasAdmissions: false,
    hasPrograms: false,
    hasTracks: false,
    hasStatuses: false,
    hasTimeline: false,
    hasRequirements: false,
    availablePrograms: [],
    admissionTracks: [],
    currentStatuses: [],
    timeline: null,
    requirements: {
      keyRequirements: [],
      generalRequirements: [],
    },
  };
}
