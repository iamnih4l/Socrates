import { NextResponse } from 'next/server';
import { callGemini } from '@/lib/gemini';
import { GENERATE_STEPS_PROMPT } from '@/lib/prompts';

export async function POST(req: Request) {
  try {
    const { projectDescription } = await req.json();

    if (!projectDescription) {
      return NextResponse.json({ error: 'projectDescription is required' }, { status: 400 });
    }

    const prompt = GENERATE_STEPS_PROMPT.replace('{{user_input}}', projectDescription);
    const responseText = await callGemini(prompt, true);
    
    // Parse the JSON safely
    const parsed = JSON.parse(responseText);
    
    // Return just the steps array as expected by the frontend
    return NextResponse.json(parsed.steps || parsed);
  } catch (error: any) {
    console.error('Error generating steps:', error);
    return NextResponse.json({ 
      error: 'Mentor consultation failed', 
      details: error.message || 'Unknown error'
    }, { status: 500 });
  }
}
