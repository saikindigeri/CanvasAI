import { NextResponse } from 'next/server';
import { optimizePrompt } from '@/lib/services/promptOptimizer';

export async function POST(req) {
  try {
    const body = await req.json();
    const { prompt } = body;

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json(
        { error: 'A prompt string is required to optimize.' },
        { status: 400 }
      );
    }

    const result = await optimizePrompt(prompt.trim());

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    console.error('[Optimize Prompt API Error]:', error.message);
    return NextResponse.json({ error: error.message || 'Failed to optimize prompt.' }, { status: 500 });
  }
}
