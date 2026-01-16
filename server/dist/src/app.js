"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const helmet_1 = __importDefault(require("helmet"));
const hpp = require('hpp');
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const xss = require('xss-clean'); // Prevent XSS attacks
dotenv_1.default.config();
const app = (0, express_1.default)();
// ==========================================
// 🛡️ SECURITY MIDDLEWARES
// ==========================================
// 1. Security Headers (Helmet)
app.use((0, helmet_1.default)());
// 2. Prevent Parameter Pollution
app.use(hpp());
// 3. Data Sanitization against XSS
// Làm sạch dữ liệu đầu vào (body, query, params) khỏi các mã độc JS
app.use(xss());
// 4. Rate Limiting (Global - Anti-DDoS)
// Mỗi IP chỉ được gửi 150 requests/15 phút
const limiter = (0, express_rate_limit_1.default)({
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
const authLimiter = (0, express_rate_limit_1.default)({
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
app.use((0, cors_1.default)({
    origin: function (origin, callback) {
        // allow requests with no origin (like mobile apps or curl requests)
        if (!origin)
            return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    credentials: true // Cho phép gửi cookie/token
}));
// 7. Parsers
app.use(express_1.default.json({ limit: '10kb' })); // Limit body size to 10kb to prevent DoS
// ==========================================
// 🚦 ROUTES
// ==========================================
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const course_routes_1 = __importDefault(require("./routes/course.routes"));
const payment_routes_1 = __importDefault(require("./routes/payment.routes"));
const lesson_routes_1 = __importDefault(require("./routes/lesson.routes"));
const progress_routes_1 = __importDefault(require("./routes/progress.routes"));
const ai_routes_1 = __importDefault(require("./routes/ai.routes"));
const order_routes_1 = __importDefault(require("./routes/order.routes"));
const gamification_routes_1 = __importDefault(require("./routes/gamification.routes"));
// Use Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/courses', course_routes_1.default);
app.use('/api/payment', payment_routes_1.default);
app.use('/api/lessons', lesson_routes_1.default);
app.use('/api/progress', progress_routes_1.default);
app.use('/api/ai', ai_routes_1.default);
app.use('/api/orders', order_routes_1.default);
app.use('/api/gamification', gamification_routes_1.default);
app.get('/', (req, res) => {
    res.send('🛡️ EdTech API is Secured & Ready!');
});
exports.default = app;
