import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini
// In production, use env var: process.env.GEMINI_API_KEY
// For this setup, we'll assume the user will set it.
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSy...');

export class AIService {
    private model;

    constructor() {
        // "gemini-1.5-flash" is optimized for speed and cost-efficiency (High Performance)
        this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }

    /**
     * Generates a response based on user functionality.
     * Uses RAG-like context injection for higher accuracy.
     */
    async generateResponse(userQuery: string, contextData: string = ''): Promise<string> {
        try {
            const systemPrompt = `
You are an intelligent assistant for an EdTech Platform.
Your goal is to help students choose courses, solve payment issues, and navigate the site.
Be concise, friendly, and helpful.

Context Information:
${contextData}

User Question: ${userQuery}
`;

            const result = await this.model.generateContent(systemPrompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('AI Generation Error:', error);
            return "I'm having trouble connecting to my brain right now. Please try again later.";
        }
    }

    /**
     * Dedicated functionality: Suggest courses based on interest
     */
    async suggestCourses(interest: string, courses: any[]) {
        const courseList = courses.map(c => `- ${c.title} (${c.price} VND): ${c.description}`).join('\n');

        const prompt = `
The user is interested in: "${interest}".
Recommend 2-3 best courses from this list:
${courseList}

Explain why they fit the user's interest.
`;

        const result = await this.model.generateContent(prompt);
        return result.response.text();
    }
}
