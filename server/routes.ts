import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { startBot, stopBot, getBotStatus } from "./bot";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Settings Routes
  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getBotSettings();
    if (!settings) {
        // Return default empty settings if none exist
        return res.json({ telegramToken: "", targetChannelId: "", openaiPrompt: "Generate 15 short, positive feedback comments for a store." });
    }
    res.json(settings);
  });

  app.post(api.settings.update.path, async (req, res) => {
    try {
      const input = api.settings.update.input.parse(req.body);
      const settings = await storage.updateBotSettings(input);
      
      // Restart bot with new settings
      await startBot();
      
      res.json(settings);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  // Logs Routes
  app.get(api.logs.list.path, async (req, res) => {
    const logs = await storage.getFeedbackLogs();
    res.json(logs);
  });

  // Bot Management Routes
  app.get(api.bot.status.path, async (req, res) => {
    res.json({ status: getBotStatus() });
  });

  app.post(api.bot.restart.path, async (req, res) => {
    await startBot();
    res.json({ success: true });
  });

  // Initialize bot on startup
  startBot().catch(console.error);

  return httpServer;
}
