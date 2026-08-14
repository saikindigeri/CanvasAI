/**
 * Free Tier Image Generation Service
 * -----------------------------------
 * This service provides zero-cost image generation using the Flux model architecture.
 * It sends requests to the public Pollinations Flux engine, downloads the synthesized
 * image buffer, and securely saves it to local disk storage.
 */

import { saveBufferImage } from './storage';

/**
 * Generates an image using the Free Tier Flux model.
 * 
 * @param {Object} options - Generation parameters
 * @param {string} options.prompt - Text description of the image to create
 * @param {number} [options.width=1024] - Image width in pixels
 * @param {number} [options.height=1024] - Image height in pixels
 * @param {number} [options.seed] - Seed number for reproducible results (-1 for random)
 * @param {string} [options.negativePrompt] - Unwanted visual elements
 * @returns {Promise<Object>} Contains stored image URL, dimensions, model name, and generation duration
 */
export async function generateImageWithFreeTier(options) {
  const startTime = Date.now();
  const width = options.width || 1024;
  const height = options.height || 1024;
  const seed =
    options.seed !== undefined && options.seed !== -1
      ? options.seed
      : Math.floor(Math.random() * 1000000);

  // Build the URL for the Flux model endpoint with custom parameters
  const encodedPrompt = encodeURIComponent(options.prompt);
  const endpoint = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&model=flux&nologo=true&seed=${seed}`;

  try {
    // 1. Send HTTP request to download the synthesized image buffer
    const res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'User-Agent': 'CanvasAI-Intelligence-Studio/1.0',
      },
    });

    if (!res.ok) {
      throw new Error(`Free tier image synthesis failed with HTTP ${res.status}`);
    }

    // 2. Convert response to a Node.js binary Buffer
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.length < 1000) {
      throw new Error('Received malformed image payload from provider.');
    }

    // 3. Save binary image directly to local disk storage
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
    console.error('[Free Tier Image Provider Error]:', err.message);
    throw new Error(`Free image generation failed: ${err.message}`);
  }
}
