import { Request, Response } from 'express';
import { AIService } from '../services/ai.service';
import { PrismaClient } from '@prisma/client';

const aiService = new AIService();
const prisma = new PrismaClient();

export const chatWithAI = async (req: Request, res: Response) => {
    try {
        const { message } = req.body;

        if (!message) {
            res.status(400).json({ error: 'Message is required' });
            return;
        }

        // 1. Light RAG: Fetch basic course list to give context
        // In a full system, we would vectors, but for "High performance/Simple" we fetch top 5 active courses
        const courses = await prisma.course.findMany({
            take: 5,
            select: { title: true, price: true, category: true }
        });

        const context = `
Available Courses Summary:
${courses.map(c => `${c.title} - ${c.price} VND`).join(', ')}

Platform Policy:
- Payments via MB Bank QR.
- Immediate access after payment success.
- 24/7 Support.
`;

        // 2. Generate
        const reply = await aiService.generateResponse(message, context);

        res.json({
            success: true,
            data: { reply }
        });

    } catch (error: any) {
        console.error('AI Chat Error:', error);
        res.status(500).json({ error: 'Failed to process chat' });
    }
};
