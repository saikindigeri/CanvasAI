import { saveBufferImage } from './storage';
import { generateImageWithFreeTier } from './freeImageProvider';

const HF_TOKEN = process.env.HF_TOKEN;

// Generates an image using Hugging Face Serverless Inference API
export async function generateImageWithHuggingFace(options) {
  const startTime = Date.now();
  const rawModel = options.model || 'black-forest-labs/FLUX.1-schnell';
  const model = rawModel.replace('hf/', '').replace('huggingface/', '');
  const width = options.width || 1024;
  const height = options.height || 1024;
  const seed =
    options.seed !== undefined && options.seed !== -1
      ? options.seed
      : Math.floor(Math.random() * 1000000);

  const activeToken = HF_TOKEN || process.env.NEXT_PUBLIC_HF_TOKEN;

  // Fallback to free tier if no HF token is configured
  if (!activeToken || activeToken.includes('your_huggingface_token')) {
    const fallbackResult = await generateImageWithFreeTier({
      prompt: options.prompt,
      width,
      height,
      seed,
      negativePrompt: options.negativePrompt,
    });
    return {
      ...fallbackResult,
      model: `hf/${model} (Free Tier)`,
    };
  }

  const endpoints = [
    `https://router.huggingface.co/hf-inference/models/${model}`,
    `https://api-inference.huggingface.co/models/${model}`,
  ];

  let lastError = null;

  for (const endpoint of endpoints) {
    try {
      const payload = {
        inputs: options.prompt,
        parameters: { width, height, seed },
      };

      if (options.negativePrompt) {
        payload.parameters.negative_prompt = options.negativePrompt;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${activeToken.trim()}`,
          'Content-Type': 'application/json',
          'x-use-cache': 'false',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        lastError = new Error(`HF error (${response.status}): ${errorText}`);
        continue;
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (buffer.length < 1000) {
        throw new Error('Received invalid image buffer from Hugging Face.');
      }

      const durationMs = Date.now() - startTime;
      const stored = await saveBufferImage(buffer, 'hf', 'png');

      return {
        stored,
        width,
        height,
        model: `hf/${model}`,
        seed,
        durationMs,
      };
    } catch (err) {
      lastError = err;
    }
  }

  console.log('Hugging Face failed, falling back to free tier:', lastError?.message);
  const fallbackResult = await generateImageWithFreeTier({
    prompt: options.prompt,
    width,
    height,
    seed,
    negativePrompt: options.negativePrompt,
  });

  return {
    ...fallbackResult,
    model: `hf/${model} (Fallback)`,
  };
}
