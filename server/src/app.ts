import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
// @ts-ignore
const hpp = require('hpp');

dotenv.config();

const app = express();

app.disable('x-powered-by');

// 1. Security Headers
app.use(helmet());

// 2. Prevent Parameter Pollution
app.use(hpp());

// Rate Limiting (Global - simple)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false
});

app.set('trust proxy', 1);
app.use('/api', limiter);

// CORS (Simple for Stability)
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.length === 0) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

app.use(express.json());

// 5. Rate Limiting (Auth - Anti-Brute Force)
// Routes Imports

// ==========================================
// 🚦 ROUTES
// ==========================================
import authRoutes from './routes/auth.routes';
import courseRoutes from './routes/course.routes';
import paymentRoutes from './routes/payment.routes';
import lessonRoutes from './routes/lesson.routes';
import progressRoutes from './routes/progress.routes';
import aiRoutes from './routes/ai.routes';
import orderRoutes from './routes/order.routes';
import gamificationRoutes from './routes/gamification.routes';

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/gamification', gamificationRoutes);

app.get('/', (req, res) => {
  res.send('🛡️ EdTech API is Secured & Ready!');
});

export default app;
