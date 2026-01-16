"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const bot_1 = require("./bot");
const cron_service_1 = require("./services/cron.service");
const PORT = process.env.PORT || 5000;
// Start Telegram Bot
(0, bot_1.setupTelegramBot)();
// Start Cron Jobs
new cron_service_1.CronService();
app_1.default.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
