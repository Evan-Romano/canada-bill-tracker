import { sqliteTable, text, integer, real, unique } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const bills = sqliteTable('bills', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  billNumber: text('bill_number').notNull(),
  parliament: integer('parliament').notNull(),
  session: integer('session').notNull(),
  titleEn: text('title_en'),
  titleFr: text('title_fr'),
  sponsor: text('sponsor'),
  billType: text('bill_type'),
  status: text('status'),
  introducedDate: text('introduced_date'),
  summary: text('summary'),
  fullTextUrl: text('full_text_url'),
  rawJson: text('raw_json'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  billUnique: unique().on(table.billNumber, table.parliament, table.session),
}))

export const criteria = sqliteTable('criteria', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  weight: real('weight').default(1.0),
  subCategories: text('sub_categories'), // JSON array
})

export const evaluations = sqliteTable('evaluations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  billId: integer('bill_id').references(() => bills.id).notNull(),
  criterionId: integer('criterion_id').references(() => criteria.id).notNull(),
  score: integer('score').notNull(),
  rationale: text('rationale'),
  isAiGenerated: integer('is_ai_generated').default(1),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  evalUnique: unique().on(table.billId, table.criterionId),
}))

export const overallScores = sqliteTable('overall_scores', {
  billId: integer('bill_id').primaryKey().references(() => bills.id),
  totalScore: real('total_score'),
  concernLevel: text('concern_level'),
  computedAt: text('computed_at'),
})

// Type exports
export type Bill = typeof bills.$inferSelect
export type NewBill = typeof bills.$inferInsert
export type Criterion = typeof criteria.$inferSelect
export type Evaluation = typeof evaluations.$inferSelect
export type OverallScore = typeof overallScores.$inferSelect
