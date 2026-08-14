import { saveBufferImage, saveBase64Image } from './storage';
import { generateImageWithFreeTier } from './freeImageProvider';

const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;

// Generates an image using Cloudflare Workers AI with fallback to free tier
export async function generateImageWithCloudflare(options) {
  const startTime = Date.now();
  const model = options.model || '@cf/black-forest-labs/flux-1-schnell';
  const width = options.width || 1024;
  const height = options.height || 1024;
  const seed =
    options.seed !== undefined && options.seed !== -1
      ? options.seed
      : Math.floor(Math.random() * 1000000);

  // Fallback to free tier if Cloudflare keys aren't set
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN) {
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
      throw new Error(`Cloudflare AI error (${response.status}): ${errorText}`);
    }

    const contentType = response.headers.get('content-type') || '';
    let stored;

    if (contentType.includes('application/json')) {
      const json = await response.json();
      const base64Data = json.result?.image || json.image;
      if (!base64Data) {
        throw new Error('No image data returned from Cloudflare.');
      }
      stored = await saveBase64Image(base64Data, 'cloudflare', 'png');
    } else {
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
    console.error('Cloudflare error, falling back to free tier:', err.message);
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

// Enhances prompt text using Cloudflare LLaMA 3.1 8B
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
              'You are a visual prompt engineer for diffusion models (Flux & SDXL). Expand the prompt with photographic composition, lighting, and textures. Return ONLY the enhanced prompt in 1-2 sentences.',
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
    return data.result?.response?.trim() || null;
  } catch {
    return null;
  }
}
