import { saveBufferImage } from './storage';

// Free Tier Flux image generator using Pollinations API
export async function generateImageWithFreeTier(options) {
  const startTime = Date.now();
  const width = options.width || 1024;
  const height = options.height || 1024;
  const seed =
    options.seed !== undefined && options.seed !== -1
      ? options.seed
      : Math.floor(Math.random() * 1000000);

  const encodedPrompt = encodeURIComponent(options.prompt);
  const endpoint = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&model=flux&nologo=true&seed=${seed}`;

  try {
    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'User-Agent': 'CanvasAI/1.0',
      },
    });

    if (!res.ok) {
      throw new Error(`Free tier request failed with status ${res.status}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length < 1000) {
      throw new Error('Received invalid image payload.');
    }

    const durationMs = Date.now() - startTime;
    const stored = await saveBufferImage(buffer, 'canvas_free', 'jpg');

    return {
      stored,
      width,
      height,
      model: 'flux-free',
      seed,
      durationMs,
    };
  } catch (err) {
    console.error('Free tier generation error:', err.message);
    throw new Error(`Free image generation failed: ${err.message}`);
  }
}
