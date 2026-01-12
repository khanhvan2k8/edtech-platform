import { Telegraf } from 'telegraf';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// You can export a function to initialize the bot
export const setupTelegramBot = () => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
        console.log(">>> TELEGRAM_BOT_TOKEN not found in .env. Bot will not start.");
        return;
    }

    const bot = new Telegraf(token);

    bot.command('start', (ctx) => {
        ctx.reply('👋 Welcome to EdTech Platform Bot!\n\nUse /courses to see our available courses.\nUse /help for more info.');
    });

    bot.command('help', (ctx) => {
        ctx.reply('Available commands:\n/courses - View all courses and prices\n/support - Get support contact info');
    });

    bot.command('courses', async (ctx) => {
        try {
            const courses = await prisma.course.findMany({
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
        } catch (error) {
            console.error('Telegram Bot Error:', error);
            ctx.reply('⚠️ Failed to fetch courses. Please try again later.');
        }
    });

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
