"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupTelegramBot = void 0;
const telegraf_1 = require("telegraf");
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// You can export a function to initialize the bot
const setupTelegramBot = () => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
        console.log(">>> TELEGRAM_BOT_TOKEN not found in .env. Bot will not start.");
        return;
    }
    const bot = new telegraf_1.Telegraf(token);
    bot.command('start', (ctx) => {
        ctx.reply('👋 Welcome to EdTech Platform Bot!\n\nUse /courses to see our available courses.\nUse /help for more info.');
    });
    bot.command('help', (ctx) => {
        ctx.reply('Available commands:\n/courses - View all courses and prices\n/support - Get support contact info');
    });
    bot.command('courses', (ctx) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const courses = yield prisma.course.findMany({
                orderBy: { title: 'asc' }
            });
            if (courses.length === 0) {
                return ctx.reply('No courses available at the moment.');
            }
            let message = '📚 **Available Courses:**\n\n';
            courses.forEach(c => {
                message += `🔹 *${c.title}*\n   Category: ${c.category}\n   Price: ${c.price.toLocaleString()} VND\n   Description: ${c.description}\n`;
                if (c.contentUrl) {
                    message += `   📂 [Drive Link](${c.contentUrl})\n`;
                }
                message += `\n`;
            });
            // Telegram requires explicit parse_mode for bolding to work, usually Markdown or HTML
            ctx.replyWithMarkdown(message);
        }
        catch (error) {
            console.error('Telegram Bot Error:', error);
            ctx.reply('⚠️ Failed to fetch courses. Please try again later.');
        }
    }));
    bot.command('support', (ctx) => {
        ctx.reply('📞 Contact our admin at: admin@edtech.com');
    });
    // Launch the bot
    bot.launch(() => {
        console.log('>>> Telegram Bot Started Successfully!');
    }).catch(err => {
        console.error('Failed to launch Telegram bot:', err);
    });
    // Enable graceful stop
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
};
exports.setupTelegramBot = setupTelegramBot;
