import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

import authRoutes from './routes/auth.routes';
import courseRoutes from './routes/course.routes';
import paymentRoutes from './routes/payment.routes';
import lessonRoutes from './routes/lesson.routes';
import progressRoutes from './routes/progress.routes';
import aiRoutes from './routes/ai.routes';
import orderRoutes from './routes/order.routes';
import gamificationRoutes from './routes/gamification.routes';

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/gamification', gamificationRoutes);


app.get('/', (req, res) => {
  res.send('EdTech API is ready');
});

export default app;
