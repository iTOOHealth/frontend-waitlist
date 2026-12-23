import { pgTable, serial, text, integer, timestamp } from 'drizzle-orm/pg-core';

export const waitlist = pgTable('waitlist', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  referralCode: text('referral_code').notNull().unique(),
  referredBy: text('referred_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const triviaResponses = pgTable('trivia_responses', {
  id: serial('id').primaryKey(),
  referralCode: text('referral_code'),
  r1q1Answer: text('r1_q1_answer').notNull(),
  r1q2Answer: text('r1_q2_answer').notNull(),
  r1Score: integer('r1_score').notNull(),
  r2q1Challenge: text('r2_q1_challenge').notNull(),
  r2q2Action: text('r2_q2_action').notNull(),
  r2q2Other: text('r2_q2_other'),
  r2q3Value: text('r2_q3_value').notNull(),
  r2q4Hesitation: text('r2_q4_hesitation').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export type WaitlistUser = typeof waitlist.$inferSelect;
export type NewWaitlistUser = typeof waitlist.$inferInsert;
export type TriviaResponse = typeof triviaResponses.$inferSelect;
export type NewTriviaResponse = typeof triviaResponses.$inferInsert;
