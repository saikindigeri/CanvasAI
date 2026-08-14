import OpenAI from 'openai';
import { getImageFromStorage } from './storage';

// Analyzes an uploaded reference image with GPT-4o Vision to extract visual features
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
      if (imageData?.buffer) {
        const base64 = imageData.buffer.toString('base64');
        const mimeType = imageData.mimeType || 'image/jpeg';
        dataUri = `data:${mimeType};base64,${base64}`;
      }
    }
  }

  if (!dataUri) return '';

  const client = new OpenAI({ apiKey });

  const systemInstruction = `You analyze reference images for text-to-image AI generators.
Extract key subject details, brand/model, colors, textures, geometry, and distinctive features.
Provide a concise description (under 50 words) focused strictly on the visual subject so an image model can recreate it accurately.
Do not say "in this image" or "the photo shows". Directly describe the subject.`;

  const userInstruction = contextPrompt
    ? `Reference Image for: "${contextPrompt}". Extract the subject's visual features:`
    : 'Extract the visual features of this reference image:';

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

    return response.choices?.[0]?.message?.content?.trim() || '';
  } catch (error) {
    console.log('Vision analysis error:', error.message);
    return '';
  }
}
