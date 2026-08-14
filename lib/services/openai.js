import OpenAI from 'openai';
import { saveBase64Image, saveBufferImage } from './storage';

// Generates an image using OpenAI DALL-E / GPT-Image models
export async function generateImageWithOpenAI(options) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('Please set OPENAI_API_KEY in your .env.local file.');
  }

  const client = new OpenAI({ apiKey });
  const rawModel = options.model || 'gpt-image-1.5';
  const model = rawModel.includes('gpt-image-1.5')
    ? 'gpt-image-1.5'
    : rawModel.includes('mini')
    ? 'gpt-image-1-mini'
    : 'gpt-image-1';

  const startTime = Date.now();

  try {
    const response = await client.images.generate({
      model,
      prompt: options.prompt,
      n: 1,
    });

    const durationMs = Date.now() - startTime;
    const item = response.data?.[0];

    if (!item?.b64_json && !item?.url) {
      throw new Error('OpenAI completed request but returned no image.');
    }

    let stored;
    if (item.b64_json) {
      stored = await saveBase64Image(item.b64_json, 'openai_gpt', 'png');
    } else if (item.url) {
      const res = await fetch(item.url);
      if (!res.ok) {
        throw new Error(`Failed to download image from OpenAI URL (HTTP ${res.status})`);
      }
      const arrayBuffer = await res.arrayBuffer();
      stored = await saveBufferImage(Buffer.from(arrayBuffer), 'openai_gpt', 'png');
    }

    return {
      stored,
      width: options.width || 1024,
      height: options.height || 1024,
      model: `openai/${model}`,
      revisedPrompt: item.revised_prompt || options.prompt,
      seed: -1,
      durationMs,
    };
  } catch (error) {
    const status = error.status || error.response?.status;
    const msg = error.message || '';

    console.error('OpenAI generation error:', { message: msg, status });

    if (status === 401 || msg.includes('Incorrect API key')) {
      throw new Error('Invalid OpenAI API key (HTTP 401). Please check your key.');
    }
    if (status === 429 || msg.includes('insufficient_quota')) {
      throw new Error('OpenAI quota or rate limit exceeded. Please check your account credits.');
    }
    if (msg.includes('content_policy')) {
      throw new Error('Prompt was rejected by OpenAI safety filter.');
    }

    throw new Error(msg || 'Failed to generate image with OpenAI.');
  }
}
