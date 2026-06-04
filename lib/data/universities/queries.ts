import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  cities,
  universities,
  university_classification_relations,
  university_classifications,
  university_quick_facts,
} from "@/lib/db/schema";
import type { Locale } from "@/lib/i18n/config";

const trackedClassificationSlugs = [
  "c9",
  "985",
  "211",
  "double-first-class",
] as const;

export async function fetchTrackedHomeClassificationGroups(locale: Locale) {
  return db
    .select({
      code: university_classifications.slug,
      name:
        locale === "zh"
          ? university_classifications.name_zh
          : university_classifications.name_en,
      fullName: sql<string | null>`null`,
      description:
        locale === "zh"
          ? university_classifications.short_description_zh
          : university_classifications.short_description_en,
      universityCount:
        sql<number>`count(distinct ${university_classification_relations.university_id})`.mapWith(
          Number,
        ),
      sortOrder: university_classifications.display_order,
    })
    .from(university_classifications)
    .leftJoin(
      university_classification_relations,
      eq(
        university_classifications.id,
        university_classification_relations.classification_id,
      ),
    )
    .where(inArray(university_classifications.slug, trackedClassificationSlugs))
    .groupBy(
      university_classifications.slug,
      university_classifications.name_en,
      university_classifications.name_zh,
      university_classifications.short_description_en,
      university_classifications.short_description_zh,
      university_classifications.display_order,
    )
    .orderBy(asc(university_classifications.display_order));
}

export async function fetchFeaturedHomeUniversities(locale: Locale) {
  return db
    .select({
      id: universities.id,
      name: universities.name_en,
      chineseName: universities.name_zh,
      city: locale === "zh" ? cities.name_zh : cities.name_en,
      slug: universities.slug,
      website: universities.website,
    })
    .from(universities)
    .innerJoin(cities, eq(universities.city_id, cities.id))
    .innerJoin(
      university_classification_relations,
      eq(universities.id, university_classification_relations.university_id),
    )
    .innerJoin(
      university_classifications,
      and(
        eq(
          university_classifications.id,
          university_classification_relations.classification_id,
        ),
        eq(university_classifications.slug, "c9"),
      ),
    )
    .orderBy(asc(universities.name_en), asc(universities.name_zh));
}

export async function fetchTopCitiesForHome() {
  return db
    .select({
      cityId: cities.id,
      cityEn: cities.name_en,
      cityZh: cities.name_zh,
      universityCount: sql<number>`count(*)`.mapWith(Number),
    })
    .from(universities)
    .innerJoin(cities, eq(universities.city_id, cities.id))
    .groupBy(cities.id, cities.name_en, cities.name_zh)
    .orderBy(desc(sql`count(*)`), asc(cities.name_en))
    .limit(6);
}

export async function fetchHomeCitySchoolRows(cityIds: string[]) {
  if (cityIds.length === 0) {
    return [];
  }

  return db
    .select({
      cityEn: cities.name_en,
      name: universities.name_en,
      chineseName: universities.name_zh,
    })
    .from(universities)
    .innerJoin(cities, eq(universities.city_id, cities.id))
    .where(inArray(cities.id, cityIds))
    .orderBy(asc(cities.name_en), asc(universities.name_en));
}

export async function fetchUniversityDetailBase(slug: string, locale: Locale) {
  const rows = await db
    .select({
      id: universities.id,
      slug: universities.slug,
      englishName: universities.name_en,
      chineseName: universities.name_zh,
      mottoEn: universities.motto_en,
      mottoZh: universities.motto_zh,
      summaryEn: universities.summary_en,
      summaryZh: universities.summary_zh,
      strengthsEn: universities.academic_strengths_en,
      strengthsZh: universities.academic_strengths_zh,
      internationalStudentLifeEn: universities.international_student_life_en,
      internationalStudentLifeZh: universities.international_student_life_zh,
      establishedYear: universities.established_year,
      studentCount: university_quick_facts.students_total,
      internationalStudentCount: university_quick_facts.international_students,
      website: universities.website,
      city: locale === "zh" ? cities.name_zh : cities.name_en,
    })
    .from(universities)
    .innerJoin(cities, eq(universities.city_id, cities.id))
    .leftJoin(
      university_quick_facts,
      eq(universities.id, university_quick_facts.university_id),
    )
    .where(eq(universities.slug, slug))
    .limit(1);

  return rows[0] ?? null;
}

export async function fetchUniversityClassificationNames(
  universityId: string,
  locale: Locale,
) {
  return db
    .select({
      name:
        locale === "zh"
          ? university_classifications.name_zh
          : university_classifications.name_en,
    })
    .from(university_classification_relations)
    .innerJoin(
      university_classifications,
      eq(
        university_classification_relations.classification_id,
        university_classifications.id,
      ),
    )
    .where(eq(university_classification_relations.university_id, universityId))
    .orderBy(asc(university_classifications.display_order));
}

export async function fetchAllUniversityClassifications(locale: Locale) {
  return db
    .select({
      id: university_classifications.id,
      code: university_classifications.slug,
      name:
        locale === "zh"
          ? university_classifications.name_zh
          : university_classifications.name_en,
      description:
        locale === "zh"
          ? university_classifications.short_description_zh
          : university_classifications.short_description_en,
      sortOrder: university_classifications.display_order,
    })
    .from(university_classifications)
    .orderBy(
      asc(university_classifications.display_order),
      asc(university_classifications.name_en),
    );
}

export async function fetchUniversitiesByClassification(locale: Locale) {
  return db
    .select({
      classificationId: university_classification_relations.classification_id,
      id: universities.id,
      name: universities.name_en,
      chineseName: universities.name_zh,
      city: locale === "zh" ? cities.name_zh : cities.name_en,
      slug: universities.slug,
      website: universities.website,
    })
    .from(university_classification_relations)
    .innerJoin(
      universities,
      eq(university_classification_relations.university_id, universities.id),
    )
    .innerJoin(cities, eq(universities.city_id, cities.id))
    .orderBy(asc(universities.name_en), asc(universities.name_zh));
}
