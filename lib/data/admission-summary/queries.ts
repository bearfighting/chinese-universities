import { and, asc, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  admission_application_documents,
  admission_categories,
  admission_cycles,
  admission_processes,
  admission_requirement_types,
  admission_requirements,
  admission_rounds,
  links,
  link_types,
  source_documents,
  universities,
} from "@/lib/db/schema";
import type { Locale } from "@/lib/i18n/config";
import type {
  AdmissionCategoryRow,
  AdmissionCycleRow,
  AdmissionLinkRow,
  AdmissionProcessRow,
  AdmissionRoundRow,
  ApplicationDocumentRow,
  RequirementRow,
} from "@/lib/universities/admission-summary/internal-types";

export type AdmissionSummaryRows = {
  categoryRows: AdmissionCategoryRow[];
  cycleRows: AdmissionCycleRow[];
  roundRows: AdmissionRoundRow[];
  processRows: AdmissionProcessRow[];
  requirementRows: RequirementRow[];
  applicationDocumentRows: ApplicationDocumentRow[];
  applicationLinkRows: AdmissionLinkRow[];
};

export async function fetchAdmissionSummaryRows(
  slug: string,
  locale: Locale,
): Promise<AdmissionSummaryRows | null> {
  const universityRows = await db
    .select({
      id: universities.id,
    })
    .from(universities)
    .where(eq(universities.slug, slug))
    .limit(1);

  const university = universityRows[0];

  if (!university) {
    return null;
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
      intakeTerm:
        locale === "zh"
          ? admission_cycles.intake_term_zh
          : admission_cycles.intake_term_en,
      opensAt: admission_cycles.opens_at,
      closesAt: admission_cycles.closes_at,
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

  const [
    categoryRows,
    roundRows,
    processRows,
    requirementRows,
    applicationDocumentRows,
    applicationLinkRows,
  ] = await Promise.all([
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
            cycleId: admission_requirements.admission_cycle_id,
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
                ? admission_requirements.brief_zh
                : admission_requirements.brief_en,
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
    cycleIds.length > 0
      ? db
          .select({
            cycleId: admission_application_documents.admission_cycle_id,
            titleEn: admission_application_documents.title_en,
            titleZh: admission_application_documents.title_zh,
            isRequired: admission_application_documents.is_required,
            displayOrder: admission_application_documents.display_order,
          })
          .from(admission_application_documents)
          .where(inArray(admission_application_documents.admission_cycle_id, cycleIds))
          .orderBy(
            asc(admission_application_documents.admission_cycle_id),
            sql`${admission_application_documents.display_order} asc nulls last`,
            asc(admission_application_documents.title_en),
          )
      : Promise.resolve([] as ApplicationDocumentRow[]),
    cycleIds.length > 0
      ? db
          .select({
            cycleId: links.admission_cycle_id,
            titleEn: links.title_en,
            titleZh: links.title_zh,
            descriptionEn: links.description_en,
            descriptionZh: links.description_zh,
            url: sql<string | null>`coalesce(${links.url}, ${source_documents.source_url})`,
            linkTypeId: links.link_type_id,
            linkTypeSlug: link_types.slug,
            isPrimary: links.is_primary,
            displayOrder: links.display_order,
          })
          .from(links)
          .innerJoin(link_types, eq(links.link_type_id, link_types.id))
          .leftJoin(
            source_documents,
            eq(links.target_source_document_id, source_documents.id),
          )
          .where(
            or(
              inArray(links.admission_cycle_id, cycleIds),
              and(
                eq(links.university_id, university.id),
                isNull(links.admission_cycle_id),
              ),
            ),
          )
          .orderBy(
            asc(links.admission_cycle_id),
            desc(links.is_primary),
            sql`${links.display_order} asc nulls last`,
            asc(links.title_en),
          )
      : Promise.resolve([] as AdmissionLinkRow[]),
  ]);

  return {
    categoryRows,
    cycleRows,
    roundRows,
    processRows,
    requirementRows,
    applicationDocumentRows,
    applicationLinkRows,
  };
}
