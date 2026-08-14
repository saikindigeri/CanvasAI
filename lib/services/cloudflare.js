/**
 * Cloudflare Workers AI Service
 * ------------------------------
 * Integrates Cloudflare's serverless AI inference platform (10,000 requests/day free tier).
 * Supported Models:
 * - @cf/black-forest-labs/flux-1-schnell (Ultra-fast photorealistic 4-step Flux model)
 * - @cf/bytedance/stable-diffusion-xl-lightning (Sub-second SDXL generation)
 * - @cf/stabilityai/stable-diffusion-xl-base-1.0
 * - @cf/meta/llama-3.1-8b-instruct (Prompt optimization & vision reasoning)
 */

import { saveBufferImage, saveBase64Image } from './storage';
import { generateImageWithFreeTier } from './freeImageProvider';

const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;

/**
 * Generates an image using Cloudflare Workers AI.
 * Falls back to zero-cost Free Tier if Cloudflare keys are not yet configured.
 *
 * @param {Object} options
 * @param {string} options.prompt
 * @param {string} [options.model='@cf/black-forest-labs/flux-1-schnell']
 * @param {number} [options.width=1024]
 * @param {number} [options.height=1024]
 * @param {number} [options.numSteps=4]
 * @param {number} [options.seed]
 * @param {string} [options.negativePrompt]
 * @returns {Promise<Object>}
 */
export async function generateImageWithCloudflare(options) {
  const startTime = Date.now();
  const model = options.model || '@cf/black-forest-labs/flux-1-schnell';
  const width = options.width || 1024;
  const height = options.height || 1024;
  const seed =
    options.seed !== undefined && options.seed !== -1
      ? options.seed
      : Math.floor(Math.random() * 1000000);

  // If Cloudflare credentials are not provided, gracefully fall back to zero-cost Flux provider
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {
    console.info(
      '[Cloudflare Workers AI] CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN not found in environment. Using zero-cost Flux engine.'
    );
    const fallbackResult = await generateImageWithFreeTier({
      prompt: options.prompt,
      width,
      height,
      seed,
      negativePrompt: options.negativePrompt,
    });
    return {
      ...fallbackResult,
      model: `${model} (Free Tier)`,
    };
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/run/${model}`;

  try {
    const payload = {
      prompt: options.prompt,
      num_steps: model.includes('flux') ? 4 : model.includes('lightning') ? 4 : 20,
      width,
      height,
      seed,
    };

    if (options.negativePrompt) {
      payload.negative_prompt = options.negativePrompt;
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn(`[Cloudflare Workers AI HTTP ${response.status}]:`, errorText);
      throw new Error(`Cloudflare Workers AI failed with status ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type') || '';
    let stored;

    if (contentType.includes('application/json')) {
      const json = await response.json();
      const base64Data = json.result?.image || json.image;
      if (!base64Data) {
        throw new Error('Cloudflare Workers AI did not return image data.');
      }
      stored = await saveBase64Image(base64Data, 'cloudflare', 'png');
    } else {
      // Direct binary image stream (image/png or image/jpeg)
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      stored = await saveBufferImage(buffer, 'cloudflare', 'png');
    }

    const durationMs = Date.now() - startTime;

    return {
      stored,
      width,
      height,
      model,
      seed,
      durationMs,
    };
  } catch (err) {
    console.error('[Cloudflare Workers AI Error]:', err.message);
    console.info('[Cloudflare Workers AI] Falling back to zero-cost Flux provider...');
    const fallbackResult = await generateImageWithFreeTier({
      prompt: options.prompt,
      width,
      height,
      seed,
      negativePrompt: options.negativePrompt,
    });
    return {
      ...fallbackResult,
      model: `${model} (Fallback)`,
    };
  }
}

/**
 * Optimizes prompts using Cloudflare LLaMA 3.1 8B Instruct (Free Tier)
 */
export async function optimizePromptWithCloudflare(prompt) {
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {
    return null;
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.1-8b-instruct`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content:
              'You are an expert visual prompt engineer for diffusion models (Flux & SDXL). Expand the user prompt with photographic composition, cinematic lighting, and rich textures. Return ONLY the enhanced prompt in 1-2 sentences.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 150,
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const improvedPrompt = data.result?.response?.trim();
    return improvedPrompt || null;
  } catch {
    return null;
  }
}
