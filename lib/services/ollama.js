/**
 * Local Ollama Prompt Optimization & Synthesis Service
 * -----------------------------------------------------
 * Connects to a locally running Ollama instance (default: http://localhost:11434)
 * to enhance simple user prompts and intelligently merge edit instructions into
 * cohesive, high-priority image generation prompts.
 */

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

/**
 * Discovers and lists all models currently installed in the local Ollama instance.
 * 
 * @returns {Promise<string[]>} Array of model names
 */
export async function getLocalOllamaModels() {
  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.models || []).map((m) => m.name);
  } catch {
    return [];
  }
}

/**
 * Optimizes a user text prompt using local Ollama LLM reasoning.
 * 
 * @param {string} userPrompt - Raw user prompt input
 * @param {string} [preferredModel] - Optional specific model to use
 * @returns {Promise<Object>} Structured optimization result
 */
export async function optimizePromptWithOllama(userPrompt, preferredModel) {
  const models = await getLocalOllamaModels();
  const selectedModel =
    preferredModel && models.includes(preferredModel)
      ? preferredModel
      : models.find((m) => m.includes('llama3.2') || m.includes('gemma') || m.includes('deepseek')) ||
        models[0] ||
        'llama3.2:1b';

  const systemInstruction = `You are a world-class prompt engineer for text-to-image AI systems (Flux, Midjourney, DALL-E).
Your task is to take a basic prompt and enhance it into a vivid, photorealistic, cinematic prompt with lighting, camera composition, and atmospheric details.
Return ONLY valid JSON matching this exact schema:
{
  "improvedPrompt": "full enhanced descriptive prompt",
  "negativePrompt": "unwanted elements (blurry, low quality, distorted, watermark)",
  "style": "cinematic commercial photography",
  "camera": "low-angle 35mm lens, f/1.8 aperture",
  "lighting": "golden hour natural backlighting with soft warm reflections"
}`;

  const promptText = `User Prompt: "${userPrompt}"\n\nGenerate the JSON output now:`;

  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: selectedModel,
        prompt: `${systemInstruction}\n\n${promptText}`,
        format: 'json',
        stream: false,
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama responded with HTTP ${res.status}`);
    }

    const data = await res.json();
    const raw = data.response;

    try {
      const parsed = JSON.parse(raw);
      return {
        improvedPrompt: parsed.improvedPrompt || userPrompt,
        negativePrompt: parsed.negativePrompt || 'blurry, low quality, distorted artifacts, text, watermark',
        style: parsed.style || 'Cinematic realism',
        camera: parsed.camera || '35mm focal length, f/2.8',
        lighting: parsed.lighting || 'Natural dynamic lighting',
        modelUsed: selectedModel,
      };
    } catch {
      return {
        improvedPrompt: raw.trim().replace(/^["']|["']$/g, ''),
        negativePrompt: 'blurry, low quality, distorted artifacts, watermark',
        style: 'Cinematic commercial',
        camera: 'Professional photography',
        lighting: 'Atmospheric natural lighting',
        modelUsed: selectedModel,
      };
    }
  } catch (err) {
    console.warn('[Ollama Prompt Optimizer Warning]:', err.message);
    return {
      improvedPrompt: `${userPrompt}, commercial advertising photography, 8k resolution, highly detailed, dramatic lighting, sharp focus, cinematic atmosphere`,
      negativePrompt: 'blurry, low quality, pixelated, distorted, bad anatomy, watermark, text',
      style: 'Commercial Cinematic',
      camera: '35mm prime lens',
      lighting: 'Golden hour dramatic lighting',
      modelUsed: 'rule-based-enhancer',
    };
  }
}

/**
 * Intelligently merges an edit instruction into a parent prompt.
 * Replaces the original subject with the user's specific requested subject (e.g. Bajaj Pulsar 150 in red)
 * and places the edited subject at the FRONT of the prompt for maximum diffusion attention.
 * 
 * @param {string} parentPrompt - Original parent generation prompt
 * @param {string} editInstruction - Specific modification requested by user
 * @returns {Promise<string>} Rewritten, high-priority prompt
 */
export async function synthesizeEditPromptWithOllama(parentPrompt, editInstruction) {
  const models = await getLocalOllamaModels();
  const selectedModel =
    models.find((m) => m.includes('llama3.2') || m.includes('gemma') || m.includes('deepseek')) ||
    models[0] ||
    'llama3.2:1b';

  const systemInstruction = `You are an expert AI image prompt rewriter.
Your task is to take an ORIGINAL PROMPT and apply the USER'S EDIT INSTRUCTION:
1. Replace or modify the subject (e.g., if original is "black motorcycle" and edit is "put pulsar 150 in red color", change the subject to "vibrant red Bajaj Pulsar 150 motorcycle with double disc brakes").
2. Put the new requested subject right at the FRONT of the prompt so the diffusion model gives it primary focus.
3. Keep the background environment, lighting, and camera composition from the original prompt.
4. Output ONLY the final revised prompt string with NO introductory text, conversational phrases, or markdown quotes.`;

  const promptText = `ORIGINAL PROMPT: "${parentPrompt}"\nUSER'S EDIT INSTRUCTION: "${editInstruction}"\n\nREVISED PROMPT:`;

  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: selectedModel,
        prompt: `${systemInstruction}\n\n${promptText}`,
        stream: false,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      let output = data.response?.trim() || '';
      // Clean up common conversational prefixes
      output = output
        .replace(/^(the revised prompt is:?|revised prompt:?|here is the revised prompt:?)\s*/i, '')
        .replace(/^["'`]|["'`]$/g, '')
        .trim();

      if (output && output.length > 10) {
        return output;
      }
    }
  } catch (err) {
    console.warn('[Ollama Edit Synthesizer Warning]:', err.message);
  }

  // Smart fallback: Place edit instruction in front of background context
  return `${editInstruction}, commercial photography, ${parentPrompt}`;
}
