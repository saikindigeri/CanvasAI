/**
 * Cloud-Native Prompt Optimization & Synthesis Service
 * ----------------------------------------------------
 * Purely serverless and deployment-ready prompt intelligence cascading across:
 * 1. OpenAI GPT-4o-mini (high-speed visual reasoning when OPENAI_API_KEY is configured)
 * 2. Cloudflare Workers AI LLaMA 3.1 8B (10,000 requests/day free tier)
 * 3. High-fidelity cinematic prompt engine fallback (zero-latency, zero-dependency)
 *
 * No local daemons, no localhost ports, 100% cloud & serverless compatible.
 */

import { optimizePromptWithCloudflare } from './cloudflare';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

/**
 * Optimizes a user text prompt into a vivid, photorealistic, structured visual prompt.
 *
 * @param {string} userPrompt - Raw user prompt input
 * @returns {Promise<Object>} Structured optimization result
 */
export async function optimizePrompt(userPrompt) {
  if (!userPrompt || typeof userPrompt !== 'string' || !userPrompt.trim()) {
    return {
      improvedPrompt: '',
      negativePrompt: 'blurry, low quality, distorted, artifacts, watermark',
      style: 'Cinematic realism',
      camera: '35mm focal length, f/1.8',
      lighting: 'Atmospheric natural lighting',
      modelUsed: 'CanvasAI Smart Synthesizer',
    };
  }

  const cleanPrompt = userPrompt.trim();

  // 1. Try OpenAI GPT-4o-mini if API key is configured
  if (OPENAI_API_KEY && !OPENAI_API_KEY.includes('your_openai_api_key')) {
    try {
      const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are a world-class prompt engineer for text-to-image AI systems (Flux, Midjourney, DALL-E).
Take a basic prompt and enhance it into a vivid, photorealistic, cinematic prompt with lighting, camera composition, and atmospheric details.
Return ONLY valid JSON matching this exact schema:
{
  "improvedPrompt": "full enhanced descriptive prompt",
  "negativePrompt": "unwanted elements (blurry, low quality, distorted, watermark, bad anatomy)",
  "style": "cinematic commercial photography",
  "camera": "35mm prime lens, f/1.8 aperture",
  "lighting": "golden hour natural backlighting with soft warm reflections"
}`,
            },
            {
              role: 'user',
              content: cleanPrompt,
            },
          ],
          response_format: { type: 'json_object' },
          max_tokens: 300,
          temperature: 0.7,
        }),
      });

      if (openaiRes.ok) {
        const openaiData = await openaiRes.json();
        const rawContent = openaiData.choices?.[0]?.message?.content?.trim();
        if (rawContent) {
          const parsed = JSON.parse(rawContent);
          return {
            improvedPrompt: parsed.improvedPrompt || cleanPrompt,
            negativePrompt: parsed.negativePrompt || 'blurry, low quality, distorted, bad proportions, watermark',
            style: parsed.style || 'Ultra-HD Cinematic',
            camera: parsed.camera || '35mm prime lens, f/1.8',
            lighting: parsed.lighting || 'Volumetric cinematic lighting',
            modelUsed: 'OpenAI GPT-4o-mini',
          };
        }
      }
    } catch (err) {
      console.warn('[Prompt Optimizer] OpenAI API call fallback:', err.message);
    }
  }

  // 2. Try Cloudflare Workers AI LLaMA 3.1 8B (100% Free Cloud Tier)
  try {
    const cfEnhanced = await optimizePromptWithCloudflare(cleanPrompt);
    if (cfEnhanced) {
      return {
        improvedPrompt: cfEnhanced,
        negativePrompt: 'blurry, low quality, distorted artifacts, watermark, text, bad anatomy',
        style: 'Photorealistic Cinematic',
        camera: 'Professional 35mm composition, f/1.8',
        lighting: 'Dynamic atmospheric lighting',
        modelUsed: 'Cloudflare Workers AI (LLaMA 3.1 8B)',
      };
    }
  } catch (err) {
    console.warn('[Prompt Optimizer] Cloudflare Workers AI fallback:', err.message);
  }

  // 3. Zero-Latency Smart Rule-Based Synthesizer Fallback (Runs everywhere, instant)
  return {
    improvedPrompt: `${cleanPrompt}, 8k resolution, cinematic lighting, sharp focus, professional color grading, award-winning photography, hyper-detailed textures`,
    negativePrompt: 'blurry, low quality, pixelated, distorted, bad anatomy, watermark, text, signature',
    style: 'Commercial Studio',
    camera: '35mm prime lens, f/1.8',
    lighting: 'Golden hour dramatic backlight',
    modelUsed: 'CanvasAI Smart Synthesizer',
  };
}

/**
 * Intelligently merges an edit instruction into a parent prompt.
 * Replaces or conditions the subject while retaining scene composition.
 *
 * @param {string} parentPrompt - Original parent prompt
 * @param {string} editInstruction - User's edit instruction (e.g. "change the car to red sports car")
 * @returns {Promise<string>} Revised prompt string
 */
export async function synthesizeEditPrompt(parentPrompt, editInstruction) {
  if (!editInstruction || !editInstruction.trim()) {
    return parentPrompt;
  }

  const cleanEdit = editInstruction.trim();

  // 1. Try OpenAI GPT-4o-mini if configured
  if (OPENAI_API_KEY && !OPENAI_API_KEY.includes('your_openai_api_key')) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are an expert AI image prompt rewriter.
Your task is to take an ORIGINAL PROMPT and apply the USER'S EDIT INSTRUCTION:
1. Replace or modify the subject according to the edit instruction.
2. Put the new requested subject at the FRONT of the prompt.
3. Keep the background, lighting, and camera composition from the original prompt.
4. Output ONLY the final revised prompt string with NO introductory text, conversational remarks, or quotation marks.`,
            },
            {
              role: 'user',
              content: `ORIGINAL PROMPT: "${parentPrompt}"\nUSER'S EDIT INSTRUCTION: "${cleanEdit}"\n\nREVISED PROMPT:`,
            },
          ],
          max_tokens: 200,
          temperature: 0.3,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        let output = data.choices?.[0]?.message?.content?.trim() || '';
        output = output
          .replace(/^(the revised prompt is:?|revised prompt:?|here is the revised prompt:?)\s*/i, '')
          .replace(/^["'`]|["'`]$/g, '')
          .trim();

        if (output && output.length > 5) {
          return output;
        }
      }
    } catch (err) {
      console.warn('[Edit Prompt Synthesizer] OpenAI fallback:', err.message);
    }
  }

  // 2. High-fidelity cloud synthesis fallback: place new subject at front with original context
  return `Featuring ${cleanEdit}, highly detailed, professional photography, ${parentPrompt}`;
}
