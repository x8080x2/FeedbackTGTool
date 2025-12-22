import { botSettings, feedbackLogs, type InsertBotSettings, type BotSettings, type InsertFeedbackLog, type FeedbackLog } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getBotSettings(): Promise<BotSettings | undefined>;
  updateBotSettings(settings: InsertBotSettings): Promise<BotSettings>;
  createFeedbackLog(log: InsertFeedbackLog): Promise<FeedbackLog>;
  getFeedbackLogs(): Promise<FeedbackLog[]>;
}

export class DatabaseStorage implements IStorage {
  async getBotSettings(): Promise<BotSettings | undefined> {
    const [settings] = await db.select().from(botSettings).limit(1);
    return settings;
  }

  async updateBotSettings(settings: InsertBotSettings): Promise<BotSettings> {
    const [existing] = await db.select().from(botSettings).limit(1);
    if (existing) {
      const [updated] = await db.update(botSettings).set(settings).where(eq(botSettings.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(botSettings).values(settings).returning();
      return created;
    }
  }

  async createFeedbackLog(log: InsertFeedbackLog): Promise<FeedbackLog> {
    const [created] = await db.insert(feedbackLogs).values(log).returning();
    return created;
  }

  async getFeedbackLogs(): Promise<FeedbackLog[]> {
    return db.select().from(feedbackLogs).orderBy(desc(feedbackLogs.sentAt));
  }
}

export const storage = new DatabaseStorage();
