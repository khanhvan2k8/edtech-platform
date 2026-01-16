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
exports.AIService = void 0;
const generative_ai_1 = require("@google/generative-ai");
// Initialize Gemini
// In production, use env var: process.env.GEMINI_API_KEY
// For this setup, we'll assume the user will set it.
const genAI = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSy...');
class AIService {
    constructor() {
        // "gemini-1.5-flash" is optimized for speed and cost-efficiency (High Performance)
        this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }
    /**
     * Generates a response based on user functionality.
     * Uses RAG-like context injection for higher accuracy.
     */
    generateResponse(userQuery_1) {
        return __awaiter(this, arguments, void 0, function* (userQuery, contextData = '') {
            try {
                const systemPrompt = `
You are an intelligent assistant for an EdTech Platform.
Your goal is to help students choose courses, solve payment issues, and navigate the site.
Be concise, friendly, and helpful.

Context Information:
${contextData}

User Question: ${userQuery}
`;
                const result = yield this.model.generateContent(systemPrompt);
                const response = yield result.response;
                return response.text();
            }
            catch (error) {
                console.error('AI Generation Error:', error);
                return "I'm having trouble connecting to my brain right now. Please try again later.";
            }
        });
    }
    /**
     * Dedicated functionality: Suggest courses based on interest
     */
    suggestCourses(interest, courses) {
        return __awaiter(this, void 0, void 0, function* () {
            const courseList = courses.map(c => `- ${c.title} (${c.price} VND): ${c.description}`).join('\n');
            const prompt = `
The user is interested in: "${interest}".
Recommend 2-3 best courses from this list:
${courseList}

Explain why they fit the user's interest.
`;
            const result = yield this.model.generateContent(prompt);
            return result.response.text();
        });
    }
}
exports.AIService = AIService;
