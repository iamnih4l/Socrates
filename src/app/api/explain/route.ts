import { NextResponse } from 'next/server';
import { callGemini } from '@/lib/gemini';
import { EXPLANATION_PROMPT } from '@/lib/prompts';

export async function POST(req: Request) {
  try {
    const { input } = await req.json();

    const prompt = EXPLANATION_PROMPT
      .replace('{{input}}', input || '');

    const responseText = await callGemini(prompt, true);
    const parsed = JSON.parse(responseText);

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error('Error explaining concept:', error);
    return NextResponse.json({ error: 'Explanation failed', details: error.message || 'Unknown error' }, { status: 500 });
  }
}
