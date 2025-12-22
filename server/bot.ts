import TelegramBot from 'node-telegram-bot-api';
import { storage } from './storage';
import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});


let bot: TelegramBot | null = null;
let isRunning = false;

export async function startBot() {
    try {
        if (bot) {
            await stopBot();
        }

        const settings = await storage.getBotSettings();
        if (!settings || !settings.telegramToken) {
            console.log("Bot token not configured.");
            isRunning = false;
            return;
        }

        bot = new TelegramBot(settings.telegramToken, { polling: true });
        isRunning = true;
        console.log("Telegram bot started.");

        bot.onText(/\/start/, async (msg) => {
            if (!bot) return;
            const chatId = msg.chat.id;

            try {
                // Get prompt from settings or use default
                const currentSettings = await storage.getBotSettings();
                const prompt = currentSettings?.openaiPrompt || "Generate 15 short, positive feedback comments for a store.";
                
                // Generate feedbacks using OpenAI
                const completion = await openai.chat.completions.create({
                    model: "gpt-5.1",
                    messages: [
                        { role: "system", content: "You are a helpful assistant that generates feedback comments." },
                        { role: "user", content: `${prompt} Return them as a JSON array of strings.` }
                    ],
                    response_format: { type: "json_object" },
                });

                const content = completion.choices[0].message.content;
                let feedbacks: string[] = [];
                try {
                    const parsed = JSON.parse(content || "{}");
                    // Handle different possible JSON structures (e.g. { feedbacks: [...] } or just [...])
                    if (Array.isArray(parsed)) {
                        feedbacks = parsed;
                    } else if (parsed.feedbacks && Array.isArray(parsed.feedbacks)) {
                        feedbacks = parsed.feedbacks;
                    } else {
                         // Fallback: try to split by newline if it's just text
                         feedbacks = (content || "").split('\n').filter(s => s.trim().length > 0);
                    }
                } catch (e) {
                    console.error("Failed to parse OpenAI response:", e);
                    feedbacks = ["Great store!", "Excellent service!", "Will come again!"];
                }

                // Take top 15 if more
                feedbacks = feedbacks.slice(0, 15);

                const keyboard = {
                    inline_keyboard: [] as any[]
                };

                // Create side-by-side buttons (2 per row)
                for (let i = 0; i < feedbacks.length; i += 2) {
                    const row = [];
                    row.push({ text: feedbacks[i], callback_data: `feedback_${i}` });
                    if (i + 1 < feedbacks.length) {
                        row.push({ text: feedbacks[i + 1], callback_data: `feedback_${i + 1}` });
                    }
                    keyboard.inline_keyboard.push(row);
                }

                // Store feedbacks in memory (simple cache for this demo) - better to use DB or session but memory is fine for MVP
                // We'll attach the feedback list to the user session implicitly via index
                // Wait, callback data has size limit. We should probably store the mapping.
                // For simplicity, we'll store the generated feedbacks in a temporary Map
                feedbackCache.set(chatId, feedbacks);

                await bot.sendMessage(chatId, "Please select a feedback option:", {
                    reply_markup: keyboard
                });

            } catch (error) {
                console.error("Error generating feedbacks:", error);
                await bot?.sendMessage(chatId, "Sorry, I couldn't generate feedbacks at the moment.");
            }
        });

        bot.on('callback_query', async (query) => {
            if (!bot) return;
            const chatId = query.message?.chat.id;
            const userId = query.from.id;
            const username = query.from.username;
            const data = query.data;

            if (!chatId || !data || !data.startsWith('feedback_')) return;

            const index = parseInt(data.split('_')[1]);
            const feedbacks = feedbackCache.get(chatId);

            if (feedbacks && feedbacks[index]) {
                const selectedFeedback = feedbacks[index];
                const currentSettings = await storage.getBotSettings();
                const targetChannelId = currentSettings?.targetChannelId;

                if (targetChannelId) {
                    try {
                        const message = `New Feedback:\n"${selectedFeedback}"\n\nFrom User: @${username || 'N/A'} (ID: ${userId})`;
                        await bot.sendMessage(targetChannelId, message);
                        await bot.answerCallbackQuery(query.id, { text: "Feedback sent!" });
                        
                        // Log to DB
                        await storage.createFeedbackLog({
                            telegramUserId: String(userId),
                            telegramUsername: username || 'N/A',
                            selectedFeedback: selectedFeedback
                        });

                    } catch (error) {
                        console.error("Error sending to channel:", error);
                        await bot.answerCallbackQuery(query.id, { text: "Failed to send feedback to channel. Check bot permissions." });
                    }
                } else {
                    await bot.answerCallbackQuery(query.id, { text: "Target channel not configured." });
                }
            } else {
                await bot.answerCallbackQuery(query.id, { text: "Session expired. Please start again." });
            }
        });

    } catch (error) {
        console.error("Error starting bot:", error);
        isRunning = false;
    }
}

export async function stopBot() {
    if (bot) {
        await bot.stopPolling();
        bot = null;
        isRunning = false;
        console.log("Telegram bot stopped.");
    }
}

export function getBotStatus() {
    return isRunning ? 'running' : 'stopped';
}

// Simple in-memory cache for feedback options: chatId -> string[]
const feedbackCache = new Map<number, string[]>();
