/**
 * OpenAI Image Generation Service
 * -------------------------------
 * Generates ultra-high-definition images using OpenAI's latest state-of-the-art
 * image models: `gpt-image-1.5`, `gpt-image-1`, and `gpt-image-1-mini`.
 * Automatically decodes the returned high-fidelity binary PNGs and saves to disk.
 */

import OpenAI from 'openai';
import { saveBase64Image, saveBufferImage } from './storage';

/**
 * Generates an image using OpenAI's image models.
 * 
 * @param {Object} options - Generation parameters
 * @param {string} options.prompt - Text description
 * @param {string} [options.model='gpt-image-1'] - 'gpt-image-1.5', 'gpt-image-1', or 'gpt-image-1-mini'
 * @param {string} [options.quality='high'] - Quality setting
 * @param {number} [options.width=1024] - Desired width
 * @param {number} [options.height=1024] - Desired height
 * @returns {Promise<Object>} Stored image metadata and duration
 */
export async function generateImageWithOpenAI(options) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'OpenAI API key is not configured. Please add OPENAI_API_KEY to your .env.local file.'
    );
  }

  const client = new OpenAI({ apiKey });
  const rawModel = options.model || 'gpt-image-1.5';
  const model =
    rawModel.includes('gpt-image-1.5')
      ? 'gpt-image-1.5'
      : rawModel.includes('mini')
      ? 'gpt-image-1-mini'
      : 'gpt-image-1';

  const startTime = Date.now();

  try {
    // 1. Call OpenAI image synthesis endpoint
    const response = await client.images.generate({
      model,
      prompt: options.prompt,
      n: 1,
    });

    const durationMs = Date.now() - startTime;
    const item = response.data?.[0];

    if (!item?.b64_json && !item?.url) {
      throw new Error('OpenAI completed the request but returned no image data.');
    }

    // 2. Decode and save the high-resolution PNG to local disk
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

    console.error('[OpenAI Image Provider Error]:', { message: msg, status });

    if (status === 401 || msg.includes('Incorrect API key')) {
      throw new Error('Invalid OpenAI API key (HTTP 401). Please check your OPENAI_API_KEY in .env.local.');
    }
    if (status === 429 || msg.includes('insufficient_quota') || msg.includes('billing')) {
      throw new Error(
        'OpenAI quota or rate limit exceeded (HTTP 429). Please check your OpenAI account billing and credits.'
      );
    }
    if (msg.includes('content_policy') || msg.includes('safety system')) {
      throw new Error('OpenAI safety filter triggered: Prompt was rejected by content policy.');
    }

    throw new Error(msg || 'Failed to generate image with OpenAI.');
  }
}
