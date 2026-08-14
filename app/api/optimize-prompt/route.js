import { NextResponse } from 'next/server';
import { optimizePromptWithOllama, getLocalOllamaModels } from '@/lib/services/ollama';

export async function POST(req) {
  try {
    const body = await req.json();
    const { prompt, model } = body;

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json(
        { error: 'A prompt string is required to optimize.' },
        { status: 400 }
      );
    }

    const result = await optimizePromptWithOllama(prompt.trim(), model);

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    console.error('[Optimize Prompt API Error]:', error.message);
    return NextResponse.json({ error: error.message || 'Failed to optimize prompt.' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const models = await getLocalOllamaModels();
    return NextResponse.json({ models }, { status: 200 });
  } catch {
    return NextResponse.json({ models: [] }, { status: 200 });
  }
}
