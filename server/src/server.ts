import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import courseRoutes from './routes/course.routes';
import paymentRoutes from './routes/payment.routes';
import { setupTelegramBot } from './bot';
import { CronService } from './services/cron.service';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/payment', paymentRoutes);

// Start Telegram Bot
setupTelegramBot();

// Start Cron Jobs
new CronService();

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
