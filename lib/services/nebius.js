import OpenAI from 'openai';

// Generates an image using Nebius AI Studio Flux Dev / Schnell
export async function generateImageWithNebius(options) {
  const apiKey = process.env.NEBIUS_API_KEY;
  if (!apiKey) {
    throw new Error('Please set NEBIUS_API_KEY in your .env.local file.');
  }

  const client = new OpenAI({
    baseURL: 'https://api.studio.nebius.com/v1/',
    apiKey,
    timeout: 30000,
  });

  const model = options.model || 'black-forest-labs/flux-dev';
  const width = options.width || 1024;
  const height = options.height || 1024;
  const numInferenceSteps = options.numInferenceSteps || (model.includes('schnell') ? 4 : 28);
  const seed = options.seed !== undefined ? options.seed : -1;
  const negativePrompt = options.negativePrompt || '';

  const startTime = Date.now();

  try {
    const response = await client.images.generate({
      model,
      response_format: 'b64_json',
      extra_body: {
        response_extension: 'webp',
        width,
        height,
        num_inference_steps: numInferenceSteps,
        negative_prompt: negativePrompt,
        seed,
      },
      prompt: options.prompt,
    });

    const durationMs = Date.now() - startTime;
    const base64 = response.data?.[0]?.b64_json;

    if (!base64) {
      throw new Error('No image data returned by Nebius provider.');
    }

    return {
      base64,
      width,
      height,
      model,
      seed,
      durationMs,
    };
  } catch (error) {
    const status = error.status || error.response?.status;
    const msg = error.message || '';

    console.error('Nebius API error:', { message: msg, status });

    if (status === 402 || msg.includes('402')) {
      throw new Error('Nebius account balance insufficient. Please top up credits.');
    }
    if (status === 401) {
      throw new Error('Authentication failed with Nebius API (HTTP 401). Check NEBIUS_API_KEY.');
    }
    if (status === 429) {
      throw new Error('Rate limit reached on Nebius API. Please wait a moment and try again.');
    }

    throw new Error(msg || 'Failed to generate image with Nebius API.');
  }
}
