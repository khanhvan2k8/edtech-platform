import app from './app';
import { setupTelegramBot } from './bot';
import { CronService } from './services/cron.service';

const PORT = process.env.PORT || 5000;

// Start Telegram Bot
setupTelegramBot();

// Start Cron Jobs
new CronService();

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
