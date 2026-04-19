import { NextResponse } from 'next/server';
import { callGemini } from '@/lib/gemini';
import { CODE_ANALYSIS_PROMPT } from '@/lib/prompts';

export async function POST(req: Request) {
  try {
    const { stepTitle, userCode } = await req.json();

    const prompt = CODE_ANALYSIS_PROMPT
      .replace('{{step}}', stepTitle || 'Unknown')
      .replace('{{code}}', userCode || '');

    const responseText = await callGemini(prompt, true);
    const parsed = JSON.parse(responseText);

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error('Error analyzing code:', error);
    return NextResponse.json({ error: 'Analysis failed', details: error.message || 'Unknown error' }, { status: 500 });
  }
}
