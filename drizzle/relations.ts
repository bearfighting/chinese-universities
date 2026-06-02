import { relations } from "drizzle-orm/relations";
import { universities, university_rankings, admission_cycles, admission_requirements, admission_requirement_groups, admission_requirement_types, source_documents, admission_categories, admission_processes, admission_rounds, admission_application_documents, admission_document_types, admission_category_types } from "./schema";

export const university_rankingsRelations = relations(university_rankings, ({one}) => ({
	university: one(universities, {
		fields: [university_rankings.university_id],
		references: [universities.id]
	}),
}));

export const universitiesRelations = relations(universities, ({many}) => ({
	university_rankings: many(university_rankings),
	admission_cycles: many(admission_cycles),
	source_documents: many(source_documents),
	admission_categories: many(admission_categories),
}));

export const admission_requirementsRelations = relations(admission_requirements, ({one}) => ({
	admission_cycle: one(admission_cycles, {
		fields: [admission_requirements.admission_cycle_id],
		references: [admission_cycles.id]
	}),
	admission_requirement_group: one(admission_requirement_groups, {
		fields: [admission_requirements.requirement_group_id],
		references: [admission_requirement_groups.id]
	}),
	admission_requirement_type: one(admission_requirement_types, {
		fields: [admission_requirements.requirement_type_id],
		references: [admission_requirement_types.id]
	}),
	source_document: one(source_documents, {
		fields: [admission_requirements.source_document_id],
		references: [source_documents.id]
	}),
}));

export const admission_cyclesRelations = relations(admission_cycles, ({one, many}) => ({
	admission_requirements: many(admission_requirements),
	university: one(universities, {
		fields: [admission_cycles.university_id],
		references: [universities.id]
	}),
	admission_category: one(admission_categories, {
		fields: [admission_cycles.admission_category_id],
		references: [admission_categories.id]
	}),
	source_document: one(source_documents, {
		fields: [admission_cycles.source_document_id],
		references: [source_documents.id]
	}),
	admission_processes: many(admission_processes),
	admission_application_documents: many(admission_application_documents),
	admission_rounds: many(admission_rounds),
}));

export const admission_requirement_groupsRelations = relations(admission_requirement_groups, ({many}) => ({
	admission_requirements: many(admission_requirements),
}));

export const admission_requirement_typesRelations = relations(admission_requirement_types, ({many}) => ({
	admission_requirements: many(admission_requirements),
}));

export const source_documentsRelations = relations(source_documents, ({one, many}) => ({
	admission_requirements: many(admission_requirements),
	admission_cycles: many(admission_cycles),
	admission_processes: many(admission_processes),
	admission_application_documents: many(admission_application_documents),
	university: one(universities, {
		fields: [source_documents.university_id],
		references: [universities.id]
	}),
	admission_rounds: many(admission_rounds),
}));

export const admission_categoriesRelations = relations(admission_categories, ({one, many}) => ({
	admission_cycles: many(admission_cycles),
	admission_category_type: one(admission_category_types, {
		fields: [admission_categories.category_type_id],
		references: [admission_category_types.id]
	}),
	university: one(universities, {
		fields: [admission_categories.university_id],
		references: [universities.id]
	}),
	admission_category: one(admission_categories, {
		fields: [admission_categories.parent_id],
		references: [admission_categories.id],
		relationName: "admission_categories_parent_id_admission_categories_id"
	}),
	admission_categories: many(admission_categories, {
		relationName: "admission_categories_parent_id_admission_categories_id"
	}),
}));

export const admission_processesRelations = relations(admission_processes, ({one}) => ({
	admission_cycle: one(admission_cycles, {
		fields: [admission_processes.admission_cycle_id],
		references: [admission_cycles.id]
	}),
	admission_round: one(admission_rounds, {
		fields: [admission_processes.admission_cycle_id],
		references: [admission_rounds.id]
	}),
	source_document: one(source_documents, {
		fields: [admission_processes.source_document_id],
		references: [source_documents.id]
	}),
}));

export const admission_roundsRelations = relations(admission_rounds, ({one, many}) => ({
	admission_processes: many(admission_processes),
	admission_cycle: one(admission_cycles, {
		fields: [admission_rounds.admission_cycle_id],
		references: [admission_cycles.id]
	}),
	source_document: one(source_documents, {
		fields: [admission_rounds.source_document_id],
		references: [source_documents.id]
	}),
}));

export const admission_application_documentsRelations = relations(admission_application_documents, ({one}) => ({
	admission_cycle: one(admission_cycles, {
		fields: [admission_application_documents.admission_cycle_id],
		references: [admission_cycles.id]
	}),
	admission_document_type: one(admission_document_types, {
		fields: [admission_application_documents.document_type_id],
		references: [admission_document_types.id]
	}),
	source_document: one(source_documents, {
		fields: [admission_application_documents.source_document_id],
		references: [source_documents.id]
	}),
}));

export const admission_document_typesRelations = relations(admission_document_types, ({many}) => ({
	admission_application_documents: many(admission_application_documents),
}));

export const admission_category_typesRelations = relations(admission_category_types, ({many}) => ({
	admission_categories: many(admission_categories),
}));