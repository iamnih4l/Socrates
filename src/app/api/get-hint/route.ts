import { NextResponse } from 'next/server';
import { callGemini } from '@/lib/gemini';
import { HINT_SYSTEM_PROMPT } from '@/lib/prompts';

export async function POST(req: Request) {
  try {
    const { problem, stepTitle, userCode, hintLevel } = await req.json();

    const prompt = HINT_SYSTEM_PROMPT
      .replace('{{problem}}', problem || 'Unknown')
      .replace('{{step}}', stepTitle || 'Unknown')
      .replace('{{code}}', userCode || '')
      .replace('{{level}}', String(hintLevel || 1));

    const responseText = await callGemini(prompt, true);
    const parsed = JSON.parse(responseText);

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error('Error generating hint:', error);
    return NextResponse.json({ error: 'Hint generation failed', details: error.message || 'Unknown error' }, { status: 500 });
  }
}
