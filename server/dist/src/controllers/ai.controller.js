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
exports.chatWithAI = void 0;
const ai_service_1 = require("../services/ai.service");
const client_1 = require("@prisma/client");
const aiService = new ai_service_1.AIService();
const prisma = new client_1.PrismaClient();
const chatWithAI = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { message } = req.body;
        if (!message) {
            res.status(400).json({ error: 'Message is required' });
            return;
        }
        // 1. Light RAG: Fetch basic course list to give context
        // In a full system, we would vectors, but for "High performance/Simple" we fetch top 5 active courses
        const courses = yield prisma.course.findMany({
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
        const reply = yield aiService.generateResponse(message, context);
        res.json({
            success: true,
            data: { reply }
        });
    }
    catch (error) {
        console.error('AI Chat Error:', error);
        res.status(500).json({ error: 'Failed to process chat' });
    }
});
exports.chatWithAI = chatWithAI;
