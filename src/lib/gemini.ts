import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);
// Using gemini-2.5-flash which is the standard high-performance model for this project
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

export async function callGemini(prompt: string, jsonMode: boolean = false) {
  if (!apiKey) {
    console.error('CRITICAL: GEMINI_API_KEY is missing from environment variables.');
    throw new Error('GEMINI_API_KEY is not configured. Please add it to your project settings.');
  }

  try {
    const generationConfig = {
      responseMimeType: jsonMode ? "application/json" : "text/plain",
    };

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig,
    });

    const responseText = result.response.text();
    if (!responseText) {
      throw new Error('Gemini API returned an empty response.');
    }
    return responseText;
  } catch (error: any) {
    console.error('Gemini API Call Error:', error.message || error);
    throw error;
  }
}
