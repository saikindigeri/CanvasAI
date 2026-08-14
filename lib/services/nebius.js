/**
 * Nebius AI Studio Image Generation Service
 * ------------------------------------------
 * Integrates with Nebius AI Studio endpoint using the official OpenAI Node SDK.
 * Supports Black Forest Labs Flux Dev and Flux Schnell diffusion models.
 */

import OpenAI from 'openai';

/**
 * Generates an image using Nebius AI Studio.
 * 
 * @param {Object} options - Generation parameters
 * @param {string} options.prompt - Text description of the image to generate
 * @param {string} [options.model='black-forest-labs/flux-dev'] - Model identifier
 * @param {number} [options.width=1024] - Image width
 * @param {number} [options.height=1024] - Image height
 * @param {number} [options.numInferenceSteps] - Number of denoising steps (28 for dev, 4 for schnell)
 * @param {number} [options.seed=-1] - Random seed for generation
 * @param {string} [options.negativePrompt=''] - Negative prompt constraint
 * @returns {Promise<Object>} Contains Base64 data, model name, dimensions, and duration in ms
 */
export async function generateImageWithNebius(options) {
  // Validate that the server-side Nebius API key is set
  const apiKey = process.env.NEBIUS_API_KEY;
  if (!apiKey) {
    throw new Error('Nebius API key is not configured. Please set NEBIUS_API_KEY in your environment variables.');
  }

  // Initialize OpenAI client pointing to Nebius AI Studio endpoint
  const client = new OpenAI({
    baseURL: 'https://api.studio.nebius.com/v1/',
    apiKey,
    timeout: 30000, // 30-second timeout limit
  });

  const model = options.model || 'black-forest-labs/flux-dev';
  const width = options.width || 1024;
  const height = options.height || 1024;
  const numInferenceSteps = options.numInferenceSteps || (model.includes('schnell') ? 4 : 28);
  const seed = options.seed !== undefined ? options.seed : -1;
  const negativePrompt = options.negativePrompt || '';

  const startTime = Date.now();

  try {
    // Call the Nebius images.generate endpoint with Flux extra parameters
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
      throw new Error('Image generation completed, but no image data was returned by the provider.');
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
    const durationMs = Date.now() - startTime;
    const status = error.status || error.response?.status;
    const msg = error.message || '';

    console.error('[Nebius Service Error]:', {
      message: msg,
      status,
      code: error.code,
      durationMs,
    });

    // Provide user-friendly, actionable error messages for common provider issues
    if (status === 402 || msg.includes('402')) {
      throw new Error(
        'Nebius AI account balance insufficient (HTTP 402 Payment Required). Please top up credits in your Nebius Studio console.'
      );
    }
    if (status === 401 || error.response?.status === 401) {
      throw new Error('Authentication failed with Nebius API (HTTP 401). Please verify your NEBIUS_API_KEY.');
    }
    if (status === 429 || error.response?.status === 429) {
      throw new Error('Rate limit exceeded on Nebius API (HTTP 429). Please wait a few moments and try again.');
    }
    if (error.code === 'ECONNABORTED' || msg.includes('timeout')) {
      throw new Error('Image generation request timed out. The provider took too long to respond.');
    }
    if (status === 400 || error.response?.status === 400) {
      throw new Error(`Invalid generation parameters: ${msg || 'Check prompt and image dimensions'}`);
    }

    throw new Error(msg || 'Failed to generate image with Nebius API.');
  }
}
