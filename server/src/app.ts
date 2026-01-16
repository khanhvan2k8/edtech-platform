import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
// @ts-ignore
const hpp = require('hpp');
import rateLimit from 'express-rate-limit';
// @ts-ignore
const xss = require('xss-clean'); // Prevent XSS attacks

dotenv.config();

const app = express();

// ==========================================
// 🛡️ SECURITY MIDDLEWARES
// ==========================================

// 1. Security Headers (Helmet)
app.use(helmet());

// 2. Prevent Parameter Pollution
app.use(hpp());

// 3. Data Sanitization against XSS
// Làm sạch dữ liệu đầu vào (body, query, params) khỏi các mã độc JS
app.use(xss());

// 4. Rate Limiting (Global - Anti-DDoS)
// Mỗi IP chỉ được gửi 150 requests/15 phút
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    message: 'Quá nhiều yêu cầu từ IP này. Vui lòng thử lại sau 15 phút.'
  }
});

// 5. Rate Limiting (Auth - Anti-Brute Force)
// Dành riêng cho đăng nhập/đăng ký: Chỉ 20 lần thử/15 phút
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    status: 429,
    message: 'Bạn đã thử đăng nhập quá nhiều lần. Vui lòng quay lại sau 15 phút.'
  }
});

// Quan trọng cho Render/Vercel: Trust Proxy
app.set('trust proxy', 1);

// Áp dụng Global Limiter
app.use('/api', limiter);
// Áp dụng Auth Limiter (Sẽ apply riêng cho route auth bên dưới)
app.use('/api/auth', authLimiter);

// 6. Strict CORS (Chặn truy cập trái phép)
// Chỉ cho phép các domain này gọi API
const allowedOrigins = [
  'http://localhost:3000', // Local dev
  'https://edtech-platform-six.vercel.app', // Production Frontend
  'https://khoa-hoc-driver.onrender.com' // Self (optional)
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true // Cho phép gửi cookie/token
}));

// 7. Parsers
app.use(express.json({ limit: '10kb' })); // Limit body size to 10kb to prevent DoS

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
