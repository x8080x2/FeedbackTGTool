import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const botSettings = pgTable("bot_settings", {
  id: serial("id").primaryKey(),
  telegramToken: text("telegram_token").notNull().default(""),
  targetChannelId: text("target_channel_id").notNull().default(""),
  openaiPrompt: text("openai_prompt").notNull().default("Generate 15 short, positive feedback comments for a store."),
});

export const feedbackLogs = pgTable("feedback_logs", {
  id: serial("id").primaryKey(),
  telegramUserId: text("telegram_user_id"),
  telegramUsername: text("telegram_username"),
  selectedFeedback: text("selected_feedback"),
  sentAt: timestamp("sent_at").defaultNow(),
});

export const insertBotSettingsSchema = createInsertSchema(botSettings);
export const insertFeedbackLogSchema = createInsertSchema(feedbackLogs).omit({ id: true, sentAt: true });

export type BotSettings = typeof botSettings.$inferSelect;
export type InsertBotSettings = z.infer<typeof insertBotSettingsSchema>;
export type FeedbackLog = typeof feedbackLogs.$inferSelect;
export type InsertFeedbackLog = z.infer<typeof insertFeedbackLogSchema>;
