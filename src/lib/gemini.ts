import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

export async function callGemini(prompt: string, jsonMode: boolean = false) {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Please add it to your environment variables.');
  }

  const generationConfig = {
    responseMimeType: jsonMode ? "application/json" : "text/plain",
  };

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig,
  });

  const responseText = result.response.text();
  return responseText;
}
