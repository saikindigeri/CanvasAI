/**
 * Multimodal Vision Intelligence Service
 * ---------------------------------------
 * Analyzes uploaded visual reference images using GPT-4o Multimodal Vision
 * to extract exact colors, contours, branding, geometry, and key subject details.
 * Injects these precise visual features into the prompt so image generators
 * (OpenAI GPT-Image, Flux) faithfully replicate the reference subject.
 */

import OpenAI from 'openai';
import { getImageFromStorage } from './storage';

/**
 * Inspects an uploaded reference image and extracts structured visual guidance.
 * 
 * @param {string} referenceUrl - Relative storage URL, external image URL, or Data URI
 * @param {string} [contextPrompt=''] - User's target prompt or intention
 * @returns {Promise<string>} Precise visual description of the reference image
 */
export async function analyzeReferenceImage(referenceUrl, contextPrompt = '') {
  if (!referenceUrl) return '';

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return '';

  let dataUri = '';

  if (referenceUrl.startsWith('data:')) {
    dataUri = referenceUrl;
  } else if (referenceUrl.startsWith('http://') || referenceUrl.startsWith('https://')) {
    dataUri = referenceUrl;
  } else {
    const filename = referenceUrl.split('/').pop();
    if (filename) {
      const imageData = await getImageFromStorage(filename);
      if (imageData && imageData.buffer) {
        const base64 = imageData.buffer.toString('base64');
        const mimeType = imageData.mimeType || 'image/jpeg';
        dataUri = `data:${mimeType};base64,${base64}`;
      }
    }
  }

  if (!dataUri) return '';

  const client = new OpenAI({ apiKey });

  const systemInstruction = `You are a world-class AI vision analyst for image generation.
Analyze this user-uploaded reference image carefully.
Extract the exact subject details, model/brand name, color scheme, distinctive geometry, textures, materials, and unique markers.
Synthesize a concise, photographic description (under 50 words) focused strictly on the visual subject so an image generation model can accurately recreate this specific item.
Do not mention "in this image" or "the photo shows". Directly describe the subject.`;

  const userInstruction = contextPrompt
    ? `Reference Image for prompt: "${contextPrompt}". Extract the subject's exact visual features:`
    : 'Extract the exact visual features of this reference image:';

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemInstruction,
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: userInstruction },
            { type: 'image_url', image_url: { url: dataUri } },
          ],
        },
      ],
      max_tokens: 150,
      temperature: 0.2,
    });

    const description = response.choices?.[0]?.message?.content?.trim();
    return description || '';
  } catch (error) {
    console.warn('[Vision Reference Analysis Warning]:', error.message);
    return '';
  }
}
