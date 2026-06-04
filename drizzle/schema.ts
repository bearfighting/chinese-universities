import { pgTable, unique, uuid, text, numeric, integer, timestamp, index, foreignKey, check, boolean, date, serial, uniqueIndex, jsonb, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const regions = pgTable("regions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	slug: text().notNull(),
	name_zh: text().notNull(),
	name_en: text().notNull(),
	area_km2: numeric({ precision: 12, scale:  2 }),
	population: integer(),
	climate_summary_en: text(),
	cost_of_living_summary_en: text(),
	transportation_summary_en: text(),
	climate_summary_zh: text(),
	cost_of_living_summary_zh: text(),
	transportation_summary_zh: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("regions_slug_key").on(table.slug),
]);

export const university_campuses = pgTable("university_campuses", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	university_id: uuid().notNull(),
	slug: text().notNull(),
	name_zh: text().notNull(),
	name_en: text().notNull(),
	campus_type: text().default('main').notNull(),
	is_primary: boolean().default(false).notNull(),
	city_id: uuid().notNull(),
	established_year: integer(),
	address_zh: text(),
	address_en: text(),
	description_zh: text(),
	description_en: text(),
	campus_environment_zh: text(),
	campus_environment_en: text(),
	international_student_life_zh: text(),
	international_student_life_en: text(),
	display_order: integer().default(100).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("university_campuses_primary_idx").using("btree", table.university_id.asc().nullsLast().op("bool_ops"), table.is_primary.asc().nullsLast().op("uuid_ops")),
	index("university_campuses_university_idx").using("btree", table.university_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.university_id],
			foreignColumns: [universities.id],
			name: "university_campuses_university_fk"
		}),
	foreignKey({
			columns: [table.city_id],
			foreignColumns: [cities.id],
			name: "university_campuses_city_fk"
		}),
	unique("university_campuses_slug_unique").on(table.university_id, table.slug),
	check("university_campuses_type_check", sql`campus_type = ANY (ARRAY['main'::text, 'branch'::text, 'graduate'::text, 'medical'::text, 'research'::text])`),
	check("university_campuses_display_order_check", sql`display_order >= 0`),
	check("university_campuses_established_year_check", sql`(established_year IS NULL) OR (established_year >= 1800)`),
]);

export const admission_rounds = pgTable("admission_rounds", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	admission_cycle_id: uuid().notNull(),
	round_slug: text().notNull(),
	round_label_en: text().notNull(),
	round_label_zh: text().notNull(),
	round_order: integer().notNull(),
	application_opens_at: timestamp({ withTimezone: true, mode: 'string' }),
	application_closes_at: timestamp({ withTimezone: true, mode: 'string' }),
	note: text(),
	source_document_id: uuid(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("admission_rounds_application_dates_idx").using("btree", table.application_opens_at.asc().nullsLast().op("timestamptz_ops"), table.application_closes_at.asc().nullsLast().op("timestamptz_ops")),
	index("admission_rounds_cycle_id_idx").using("btree", table.admission_cycle_id.asc().nullsLast().op("uuid_ops")),
	index("admission_rounds_source_document_id_idx").using("btree", table.source_document_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.admission_cycle_id],
			foreignColumns: [admission_cycles.id],
			name: "admission_rounds_cycle_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.source_document_id],
			foreignColumns: [source_documents.id],
			name: "admission_rounds_source_document_fk"
		}).onDelete("set null"),
	unique("admission_rounds_id_cycle_unique").on(table.id, table.admission_cycle_id),
	unique("admission_rounds_cycle_slug_unique").on(table.admission_cycle_id, table.round_slug),
	unique("admission_rounds_cycle_order_unique").on(table.admission_cycle_id, table.round_order),
	check("admission_rounds_round_order_check", sql`round_order > 0`),
	check("admission_rounds_application_dates_check", sql`(application_opens_at IS NULL) OR (application_closes_at IS NULL) OR (application_opens_at <= application_closes_at)`),
]);

export const source_documents = pgTable("source_documents", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	university_id: uuid(),
	slug: text().notNull(),
	title_original: text().notNull(),
	title_en: text(),
	title_zh: text(),
	source_topic: text().notNull(),
	source_type: text().notNull(),
	source_format: text().notNull(),
	source_org_name: text(),
	source_url: text(),
	language: text(),
	publication_date: date(),
	effective_from: date(),
	effective_to: date(),
	last_checked_at: timestamp({ withTimezone: true, mode: 'string' }),
	link_status: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.university_id],
			foreignColumns: [universities.id],
			name: "source_documents_university_id_fkey"
		}),
	unique("source_documents_slug_key").on(table.slug),
]);

export const admission_requirement_types = pgTable("admission_requirement_types", {
	id: serial().primaryKey().notNull(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	description_en: text(),
	description_zh: text(),
	display_order: integer(),
	is_active: boolean().default(true).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("admission_requirement_types_slug_key").on(table.slug),
]);

export const link_types = pgTable("link_types", {
	id: serial().primaryKey().notNull(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	description_en: text(),
	description_zh: text(),
	icon_name: text(),
	display_order: integer().default(100),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("link_types_slug_key").on(table.slug),
]);

export const cities = pgTable("cities", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	slug: text().notNull(),
	name_zh: text().notNull(),
	name_en: text().notNull(),
	area_km2: numeric({ precision: 12, scale:  2 }),
	population: integer(),
	climate_summary_en: text(),
	cost_of_living_summary_en: text(),
	transportation_summary_en: text(),
	climate_summary_zh: text(),
	cost_of_living_summary_zh: text(),
	transportation_summary_zh: text(),
	region_id: uuid().notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("cities_slug_key").on(table.slug),
]);

export const university_quick_facts = pgTable("university_quick_facts", {
	university_id: uuid().primaryKey().notNull(),
	founded_year: integer(),
	students_total: integer(),
	international_students: integer(),
	faculty_members: integer(),
	academicians: integer(),
	undergraduate_programs: integer(),
	master_programs: integer(),
	doctoral_programs: integer(),
	schools_colleges: integer(),
	campus_area_hectares: numeric(),
	library_books: integer(),
	esi_top_1_percent_subjects: integer(),
	national_key_labs: integer(),
	affiliated_hospitals: integer(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.university_id],
			foreignColumns: [universities.id],
			name: "university_quick_facts_university_fk"
		}).onDelete("cascade"),
	check("university_quick_facts_founded_year_check", sql`(founded_year IS NULL) OR ((founded_year >= 1800) AND (founded_year <= (EXTRACT(year FROM now()))::integer))`),
	check("university_quick_facts_non_negative_check", sql`((students_total IS NULL) OR (students_total >= 0)) AND ((international_students IS NULL) OR (international_students >= 0)) AND ((faculty_members IS NULL) OR (faculty_members >= 0)) AND ((academicians IS NULL) OR (academicians >= 0)) AND ((undergraduate_programs IS NULL) OR (undergraduate_programs >= 0)) AND ((master_programs IS NULL) OR (master_programs >= 0)) AND ((doctoral_programs IS NULL) OR (doctoral_programs >= 0)) AND ((schools_colleges IS NULL) OR (schools_colleges >= 0)) AND ((campus_area_hectares IS NULL) OR (campus_area_hectares >= (0)::numeric)) AND ((library_books IS NULL) OR (library_books >= 0)) AND ((esi_top_1_percent_subjects IS NULL) OR (esi_top_1_percent_subjects >= 0)) AND ((national_key_labs IS NULL) OR (national_key_labs >= 0)) AND ((affiliated_hospitals IS NULL) OR (affiliated_hospitals >= 0))`),
	check("university_quick_facts_international_students_check", sql`(international_students IS NULL) OR (students_total IS NULL) OR (international_students <= students_total)`),
]);

export const admission_categories = pgTable("admission_categories", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	category_type_id: integer().notNull(),
	university_id: uuid().notNull(),
	parent_id: uuid(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	description_en: text(),
	description_zh: text(),
	display_order: integer(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.category_type_id],
			foreignColumns: [admission_category_types.id],
			name: "admission_categories_category_type_fk"
		}),
	foreignKey({
			columns: [table.university_id],
			foreignColumns: [universities.id],
			name: "admission_categories_university_fk"
		}),
	foreignKey({
			columns: [table.parent_id],
			foreignColumns: [table.id],
			name: "admission_categories_parent_fk"
		}),
	unique("admission_categories_university_slug_unique").on(table.university_id, table.slug),
	check("admission_categories_no_self_parent", sql`id <> parent_id`),
]);

export const degree_levels = pgTable("degree_levels", {
	id: serial().primaryKey().notNull(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	description_en: text(),
	description_zh: text(),
	display_order: integer(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("degree_levels_slug_key").on(table.slug),
]);

export const university_rankings = pgTable("university_rankings", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	university_id: uuid().notNull(),
	system: text().notNull(),
	year: integer().notNull(),
	rank_from: integer(),
	rank_to: integer(),
	rank_text: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.university_id],
			foreignColumns: [universities.id],
			name: "university_rankings_university_id_fkey"
		}).onDelete("cascade"),
	unique("university_rankings_unique").on(table.university_id, table.system, table.year),
	check("university_rankings_year_check", sql`(year >= 2000) AND (year <= 2100)`),
	check("university_rankings_rank_from_check", sql`(rank_from IS NULL) OR (rank_from > 0)`),
	check("university_rankings_rank_range_check", sql`(rank_to IS NULL) OR (rank_from IS NOT NULL)`),
	check("university_rankings_rank_to_check", sql`(rank_to IS NULL) OR (rank_to >= rank_from)`),
]);

export const admission_cycles = pgTable("admission_cycles", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	university_id: uuid().notNull(),
	admission_category_id: uuid().notNull(),
	cycle_slug: text().notNull(),
	cycle_label_en: text().notNull(),
	cycle_label_zh: text().notNull(),
	admission_year: integer().notNull(),
	intake_term_en: text(),
	intake_term_zh: text(),
	round_label_en: text(),
	round_label_zh: text(),
	opens_at: date(),
	closes_at: date(),
	source_document_id: uuid(),
	note: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.university_id],
			foreignColumns: [universities.id],
			name: "admission_cycles_university_fk"
		}),
	foreignKey({
			columns: [table.admission_category_id],
			foreignColumns: [admission_categories.id],
			name: "admission_cycles_admission_category_fk"
		}),
	foreignKey({
			columns: [table.source_document_id],
			foreignColumns: [source_documents.id],
			name: "admission_cycles_source_document_fk"
		}),
	unique("admission_cycles_university_category_cycle_unique").on(table.university_id, table.admission_category_id, table.cycle_slug),
	check("admission_cycles_year_check", sql`(admission_year >= 2000) AND (admission_year <= 2100)`),
	check("admission_cycles_date_check", sql`(opens_at IS NULL) OR (closes_at IS NULL) OR (opens_at <= closes_at)`),
	check("admission_cycles_cycle_slug_not_empty", sql`length(TRIM(BOTH FROM cycle_slug)) > 0`),
]);

export const admission_exam_types = pgTable("admission_exam_types", {
	id: serial().primaryKey().notNull(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	exam_category: text().notNull(),
	description_en: text(),
	description_zh: text(),
	official_website: text(),
	display_order: integer(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("admission_exam_types_slug_key").on(table.slug),
	check("admission_exam_types_exam_category_check", sql`exam_category = ANY (ARRAY['standardized_test'::text, 'curriculum'::text, 'secondary_diploma'::text, 'language_test'::text, 'scholarship_exam'::text, 'national_exam'::text, 'other'::text])`),
	check("admission_exam_types_display_order_check", sql`(display_order IS NULL) OR (display_order >= 0)`),
]);

export const admission_document_types = pgTable("admission_document_types", {
	id: serial().primaryKey().notNull(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	description_en: text(),
	description_zh: text(),
	display_order: integer().default(100),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("admission_document_types_slug_key").on(table.slug),
	check("admission_document_types_slug_check", sql`slug ~ '^[a-z0-9_]+$'::text`),
	check("admission_document_types_display_order_check", sql`(display_order IS NULL) OR (display_order >= 0)`),
	check("admission_document_types_name_en_not_blank_check", sql`btrim(name_en) <> ''::text`),
	check("admission_document_types_name_zh_not_blank_check", sql`btrim(name_zh) <> ''::text`),
]);

export const admission_processes = pgTable("admission_processes", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	admission_cycle_id: uuid().notNull(),
	admission_round_id: uuid(),
	admission_program_id: uuid(),
	stage_order: integer().notNull(),
	process_type: text().notNull(),
	title_en: text(),
	title_zh: text(),
	description_en: text(),
	description_zh: text(),
	starts_at: timestamp({ withTimezone: true, mode: 'string' }),
	ends_at: timestamp({ withTimezone: true, mode: 'string' }),
	date_note: text(),
	is_required: boolean().default(true).notNull(),
	action_required: boolean().default(false).notNull(),
	note: text(),
	source_document_id: uuid(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("admission_processes_cycle_idx").using("btree", table.admission_cycle_id.asc().nullsLast().op("uuid_ops")),
	index("admission_processes_cycle_order_idx").using("btree", table.admission_cycle_id.asc().nullsLast().op("uuid_ops"), table.stage_order.asc().nullsLast().op("int4_ops")),
	uniqueIndex("admission_processes_cycle_stage_unique_idx").using("btree", table.admission_cycle_id.asc().nullsLast().op("int4_ops"), table.stage_order.asc().nullsLast().op("int4_ops")).where(sql`((admission_round_id IS NULL) AND (admission_program_id IS NULL))`),
	index("admission_processes_round_idx").using("btree", table.admission_round_id.asc().nullsLast().op("uuid_ops")),
	index("admission_processes_round_order_idx").using("btree", table.admission_round_id.asc().nullsLast().op("uuid_ops"), table.stage_order.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("admission_processes_round_stage_unique_idx").using("btree", table.admission_round_id.asc().nullsLast().op("int4_ops"), table.stage_order.asc().nullsLast().op("int4_ops")).where(sql`((admission_round_id IS NOT NULL) AND (admission_program_id IS NULL))`),
	index("admission_processes_source_document_idx").using("btree", table.source_document_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.admission_cycle_id],
			foreignColumns: [admission_cycles.id],
			name: "admission_processes_cycle_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.admission_cycle_id, table.admission_round_id],
			foreignColumns: [admission_rounds.id, admission_rounds.admission_cycle_id],
			name: "admission_processes_round_cycle_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.source_document_id],
			foreignColumns: [source_documents.id],
			name: "admission_processes_source_document_fk"
		}).onDelete("set null"),
	check("admission_processes_stage_order_check", sql`stage_order > 0`),
	check("admission_processes_process_type_check", sql`process_type = ANY (ARRAY['online_application'::text, 'document_upload'::text, 'application_fee_payment'::text, 'preliminary_review'::text, 'department_review'::text, 'written_exam'::text, 'interview'::text, 'admission_decision'::text, 'original_document_submission'::text, 'admission_notice'::text, 'visa_application'::text, 'registration'::text, 'other'::text])`),
	check("admission_processes_date_range_check", sql`(starts_at IS NULL) OR (ends_at IS NULL) OR (starts_at <= ends_at)`),
	check("admission_processes_title_check", sql`(title_en IS NOT NULL) OR (title_zh IS NOT NULL)`),
	check("admission_processes_description_check", sql`(description_en IS NOT NULL) OR (description_zh IS NOT NULL) OR (note IS NOT NULL)`),
]);

export const university_classifications = pgTable("university_classifications", {
	id: serial().primaryKey().notNull(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	short_description_en: text().notNull(),
	short_description_zh: text().notNull(),
	description_en: text().notNull(),
	description_zh: text().notNull(),
	display_order: integer(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("university_classifications_slug_key").on(table.slug),
]);

export const admission_requirements = pgTable("admission_requirements", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	admission_cycle_id: uuid().notNull(),
	admission_program_id: uuid(),
	requirement_group_id: integer(),
	requirement_type_id: integer().notNull(),
	title_en: text(),
	title_zh: text(),
	brief_en: text(),
	brief_zh: text(),
	content_en: text(),
	content_zh: text(),
	requirement_value: jsonb(),
	rule_effect: text().default('required').notNull(),
	priority: integer().default(100),
	is_snapshot_visible: boolean().default(false).notNull(),
	note: text(),
	source_document_id: uuid(),
	display_order: integer(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_admission_requirements_cycle").using("btree", table.admission_cycle_id.asc().nullsLast().op("uuid_ops")),
	index("idx_admission_requirements_cycle_effect").using("btree", table.admission_cycle_id.asc().nullsLast().op("text_ops"), table.rule_effect.asc().nullsLast().op("uuid_ops")),
	index("idx_admission_requirements_group").using("btree", table.requirement_group_id.asc().nullsLast().op("int4_ops")),
	index("idx_admission_requirements_program").using("btree", table.admission_program_id.asc().nullsLast().op("uuid_ops")),
	index("idx_admission_requirements_snapshot").using("btree", table.admission_cycle_id.asc().nullsLast().op("bool_ops"), table.is_snapshot_visible.asc().nullsLast().op("int4_ops"), table.priority.asc().nullsLast().op("int4_ops"), table.display_order.asc().nullsLast().op("bool_ops")),
	index("idx_admission_requirements_source_document").using("btree", table.source_document_id.asc().nullsLast().op("uuid_ops")),
	index("idx_admission_requirements_type").using("btree", table.requirement_type_id.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.admission_cycle_id],
			foreignColumns: [admission_cycles.id],
			name: "admission_requirements_cycle_fk"
		}),
	foreignKey({
			columns: [table.requirement_group_id],
			foreignColumns: [admission_requirement_groups.id],
			name: "admission_requirements_group_fk"
		}),
	foreignKey({
			columns: [table.requirement_type_id],
			foreignColumns: [admission_requirement_types.id],
			name: "admission_requirements_type_fk"
		}),
	foreignKey({
			columns: [table.source_document_id],
			foreignColumns: [source_documents.id],
			name: "admission_requirements_source_document_fk"
		}),
	check("admission_requirements_title_check", sql`(NULLIF(TRIM(BOTH FROM title_en), ''::text) IS NOT NULL) OR (NULLIF(TRIM(BOTH FROM title_zh), ''::text) IS NOT NULL)`),
	check("admission_requirements_content_check", sql`(NULLIF(TRIM(BOTH FROM content_en), ''::text) IS NOT NULL) OR (NULLIF(TRIM(BOTH FROM content_zh), ''::text) IS NOT NULL)`),
	check("admission_requirements_brief_en_check", sql`(brief_en IS NULL) OR (NULLIF(TRIM(BOTH FROM brief_en), ''::text) IS NOT NULL)`),
	check("admission_requirements_brief_zh_check", sql`(brief_zh IS NULL) OR (NULLIF(TRIM(BOTH FROM brief_zh), ''::text) IS NOT NULL)`),
	check("admission_requirements_snapshot_brief_check", sql`(is_snapshot_visible = false) OR (NULLIF(TRIM(BOTH FROM COALESCE(brief_en, brief_zh, ''::text)), ''::text) IS NOT NULL)`),
	check("admission_requirements_rule_effect_check", sql`rule_effect = ANY (ARRAY['required'::text, 'recommended'::text, 'conditional'::text, 'exempted'::text, 'not_allowed'::text, 'informational'::text])`),
	check("admission_requirements_priority_check", sql`priority >= 0`),
	check("admission_requirements_display_order_check", sql`(display_order IS NULL) OR (display_order >= 0)`),
]);

export const admission_application_documents = pgTable("admission_application_documents", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	admission_cycle_id: uuid().notNull(),
	admission_program_id: uuid(),
	document_type_id: integer().notNull(),
	title_en: text(),
	title_zh: text(),
	description_en: text(),
	description_zh: text(),
	is_required: boolean().default(true),
	minimum_count: integer(),
	maximum_count: integer(),
	accepted_languages: text().array(),
	accepted_formats: text().array(),
	note: text(),
	source_document_id: uuid(),
	display_order: integer().default(100),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.admission_cycle_id],
			foreignColumns: [admission_cycles.id],
			name: "admission_application_documents_cycle_fk"
		}),
	foreignKey({
			columns: [table.document_type_id],
			foreignColumns: [admission_document_types.id],
			name: "admission_application_documents_document_type_fk"
		}),
	foreignKey({
			columns: [table.source_document_id],
			foreignColumns: [source_documents.id],
			name: "admission_application_documents_source_document_fk"
		}),
	check("admission_application_documents_minimum_count_check", sql`(minimum_count IS NULL) OR (minimum_count >= 0)`),
	check("admission_application_documents_maximum_count_check", sql`(maximum_count IS NULL) OR (maximum_count >= 0)`),
	check("admission_application_documents_count_range_check", sql`(minimum_count IS NULL) OR (maximum_count IS NULL) OR (minimum_count <= maximum_count)`),
	check("admission_application_documents_display_order_check", sql`(display_order IS NULL) OR (display_order >= 0)`),
	check("admission_application_documents_title_not_empty_check", sql`(title_en IS NULL) OR (btrim(title_en) <> ''::text)`),
	check("admission_application_documents_title_zh_not_empty_check", sql`(title_zh IS NULL) OR (btrim(title_zh) <> ''::text)`),
]);

export const universities = pgTable("universities", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	slug: text().notNull(),
	name_zh: text().notNull(),
	name_en: text().notNull(),
	motto_zh: text(),
	motto_en: text(),
	summary_zh: text(),
	summary_en: text(),
	description_zh: text(),
	description_en: text(),
	academic_strengths_zh: text().array(),
	academic_strengths_en: text().array(),
	international_student_life_zh: text(),
	international_student_life_en: text(),
	best_for_zh: text().array(),
	best_for_en: text().array(),
	website: text(),
	university_type: text(),
	established_year: integer(),
	city_id: uuid().notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.city_id],
			foreignColumns: [cities.id],
			name: "universities_city_fk"
		}),
	unique("universities_slug_key").on(table.slug),
	check("universities_established_year_check", sql`(established_year IS NULL) OR ((established_year >= 1800) AND (established_year <= (EXTRACT(year FROM now()))::integer))`),
]);

export const admission_category_types = pgTable("admission_category_types", {
	id: serial().primaryKey().notNull(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	description_en: text(),
	description_zh: text(),
	display_order: integer(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("admission_category_types_slug_key").on(table.slug),
]);

export const admission_requirement_groups = pgTable("admission_requirement_groups", {
	id: serial().primaryKey().notNull(),
	slug: text().notNull(),
	name_en: text().notNull(),
	name_zh: text().notNull(),
	description_en: text(),
	description_zh: text(),
	display_order: integer(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	unique("admission_requirement_groups_slug_key").on(table.slug),
]);

export const admission_exam_requirements = pgTable("admission_exam_requirements", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	admission_cycle_id: uuid().notNull(),
	admission_program_id: uuid(),
	exam_type_id: integer().notNull(),
	title_en: text(),
	title_zh: text(),
	requirement_text_en: text(),
	requirement_text_zh: text(),
	criteria_json: jsonb(),
	note_en: text(),
	note_zh: text(),
	source_document_id: uuid(),
	display_order: integer().default(100),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
});

export const links = pgTable("links", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	university_id: uuid(),
	admission_cycle_id: uuid(),
	target_source_document_id: uuid(),
	link_type_id: integer().notNull(),
	title_en: text().notNull(),
	title_zh: text().notNull(),
	description_en: text(),
	description_zh: text(),
	url: text(),
	is_primary: boolean().default(false),
	display_order: integer().default(100),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	index("links_admission_cycle_id_idx").using("btree", table.admission_cycle_id.asc().nullsLast().op("uuid_ops")),
	index("links_is_primary_idx").using("btree", table.is_primary.asc().nullsLast().op("bool_ops")),
	index("links_link_type_id_idx").using("btree", table.link_type_id.asc().nullsLast().op("int4_ops")),
	uniqueIndex("links_one_primary_per_parent_idx").using("btree", sql`COALESCE(university_id, '00000000-0000-0000-0000-000000000000':`, sql`COALESCE(admission_cycle_id, '00000000-0000-0000-0000-000000000`, sql`COALESCE(target_source_document_id, '00000000-0000-0000-0000-00`).where(sql`(is_primary = true)`),
	index("links_target_source_document_id_idx").using("btree", table.target_source_document_id.asc().nullsLast().op("uuid_ops")),
	index("links_university_id_idx").using("btree", table.university_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.link_type_id],
			foreignColumns: [link_types.id],
			name: "links_link_type_fk"
		}),
	foreignKey({
			columns: [table.university_id],
			foreignColumns: [universities.id],
			name: "links_university_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.admission_cycle_id],
			foreignColumns: [admission_cycles.id],
			name: "links_admission_cycle_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.target_source_document_id],
			foreignColumns: [source_documents.id],
			name: "links_target_source_document_fk"
		}).onDelete("set null"),
	check("links_parent_required_check", sql`(
CASE
    WHEN (university_id IS NOT NULL) THEN 1
    ELSE 0
END +
CASE
    WHEN (admission_cycle_id IS NOT NULL) THEN 1
    ELSE 0
END) = 1`),
	check("links_target_required_check", sql`(target_source_document_id IS NOT NULL) OR (url IS NOT NULL)`),
]);

export const university_classification_relations = pgTable("university_classification_relations", {
	university_id: uuid().notNull(),
	classification_id: integer().notNull(),
}, (table) => [
	primaryKey({ columns: [table.university_id, table.classification_id], name: "university_classification_relations_pkey"}),
]);

export const admission_cycle_source_documents = pgTable("admission_cycle_source_documents", {
	admission_cycle_id: uuid().notNull(),
	source_document_id: uuid().notNull(),
	relation_type: text().notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow(),
}, (table) => [
	primaryKey({ columns: [table.admission_cycle_id, table.source_document_id], name: "admission_cycle_source_documents_pkey"}),
	check("admission_cycle_source_documents_relation_type_check", sql`relation_type = ANY (ARRAY['primary'::text, 'supplementary'::text, 'reference'::text])`),
]);
