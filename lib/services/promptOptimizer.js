import { optimizePromptWithCloudflare } from './cloudflare';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// Enhances a prompt with photographic details, lighting, and camera specs
export async function optimizePrompt(userPrompt) {
  if (!userPrompt?.trim()) {
    return {
      improvedPrompt: '',
      negativePrompt: 'blurry, low quality, distorted, artifacts, watermark',
      style: 'Cinematic realism',
      camera: '35mm focal length, f/1.8',
      lighting: 'Atmospheric natural lighting',
      modelUsed: 'Smart Synthesizer',
    };
  }

  const promptText = userPrompt.trim();

  // Try OpenAI if API key is provided
  if (OPENAI_API_KEY && !OPENAI_API_KEY.includes('your_openai_api_key')) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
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
              content: `You are an AI prompt optimizer for image generation models (Flux, Midjourney, DALL-E).
Improve the user prompt into a photorealistic, cinematic description with lighting and camera details.
Return only valid JSON with this format:
{
  "improvedPrompt": "full improved prompt",
  "negativePrompt": "unwanted artifacts, blur, watermark",
  "style": "cinematic commercial photography",
  "camera": "35mm lens, f/1.8 aperture",
  "lighting": "golden hour natural lighting"
}`,
            },
            {
              role: 'user',
              content: promptText,
            },
          ],
          response_format: { type: 'json_object' },
          max_tokens: 300,
          temperature: 0.7,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) {
          const parsed = JSON.parse(content);
          return {
            improvedPrompt: parsed.improvedPrompt || promptText,
            negativePrompt: parsed.negativePrompt || 'blurry, low quality, distorted, watermark',
            style: parsed.style || 'Cinematic',
            camera: parsed.camera || '35mm lens, f/1.8',
            lighting: parsed.lighting || 'Volumetric natural lighting',
            modelUsed: 'OpenAI GPT-4o-mini',
          };
        }
      }
    } catch (err) {
      console.log('OpenAI optimize prompt fallback:', err.message);
    }
  }

  // Try Cloudflare Workers AI free tier
  try {
    const cfResult = await optimizePromptWithCloudflare(promptText);
    if (cfResult) {
      return {
        improvedPrompt: cfResult,
        negativePrompt: 'blurry, low quality, distorted, watermark',
        style: 'Photorealistic Cinematic',
        camera: '35mm composition, f/1.8',
        lighting: 'Atmospheric lighting',
        modelUsed: 'Cloudflare Workers AI',
      };
    }
  } catch (err) {
    console.log('Cloudflare optimize prompt fallback:', err.message);
  }

  // Fast default rule-based prompt enhancement
  return {
    improvedPrompt: `${promptText}, 8k resolution, cinematic lighting, sharp focus, award-winning photography, detailed textures`,
    negativePrompt: 'blurry, low quality, pixelated, distorted, watermark',
    style: 'Commercial Studio',
    camera: '35mm prime lens, f/1.8',
    lighting: 'Golden hour backlight',
    modelUsed: 'Smart Synthesizer',
  };
}

// Rewrites a parent prompt with new edit instructions
export async function synthesizeEditPrompt(parentPrompt, editInstruction) {
  if (!editInstruction?.trim()) {
    return parentPrompt;
  }

  const instruction = editInstruction.trim();

  // Try OpenAI to smartly merge the prompt
  if (OPENAI_API_KEY && !OPENAI_API_KEY.includes('your_openai_api_key')) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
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
              content: `You rewrite image prompts. Apply the edit instruction to the original prompt:
1. Replace/modify the main subject as requested.
2. Put the new subject at the front of the prompt.
3. Keep the background, lighting, and composition from the original prompt.
4. Output only the final updated prompt text with no quotes or extra text.`,
            },
            {
              role: 'user',
              content: `Original Prompt: "${parentPrompt}"\nEdit Instruction: "${instruction}"\n\nUpdated Prompt:`,
            },
          ],
          max_tokens: 200,
          temperature: 0.3,
        }),
      });

      if (res.ok) {
        const data = await res.json();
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
      console.log('Error rewriting prompt with OpenAI:', err.message);
    }
  }

  // Simple template fallback
  return `Featuring ${instruction}, highly detailed, professional photography, ${parentPrompt}`;
}
