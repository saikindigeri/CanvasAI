import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { generateImageWithNebius } from '@/lib/services/nebius';
import { generateImageWithFreeTier } from '@/lib/services/freeImageProvider';
import { generateImageWithOpenAI } from '@/lib/services/openai';
import { generateImageWithCloudflare } from '@/lib/services/cloudflare';
import { generateImageWithHuggingFace } from '@/lib/services/huggingface';
import { synthesizeEditPrompt } from '@/lib/services/promptOptimizer';
import { analyzeReferenceImage } from '@/lib/services/vision';
import { saveBase64Image } from '@/lib/services/storage';
import {
  createGenerationRecord,
  getGenerationById,
  updateGenerationCompleted,
  updateGenerationFailed,
} from '@/lib/services/generations';

export const maxDuration = 60; // 60s timeout for image synthesis

export async function POST(req) {
  let userId = 'guest';

  // Check user session if Clerk is used
  try {
    const authResult = await auth();
    if (authResult?.userId) {
      userId = authResult.userId;
    }
  } catch {
    // Guest user session
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const {
    prompt,
    model = 'flux-free',
    width = 1024,
    height = 1024,
    numInferenceSteps,
    seed,
    negativePrompt,
    quality = 'hd',
    style = 'vivid',
    parentId,
    editInstruction,
    referenceImageUrl,
  } = body;

  let effectivePrompt = prompt ? prompt.trim() : '';
  let nextVersion = 1;
  let validatedParentId = null;
  let chosenModel = model;

  // Handle iterative edits (v1 -> v2)
  if (parentId) {
    const parentRecord = await getGenerationById(parentId);
    if (parentRecord) {
      validatedParentId = parentRecord.id;
      nextVersion = (parentRecord.version || 1) + 1;

      if (!body.model || body.model === 'flux-free') {
        chosenModel = parentRecord.model || 'flux-free';
      }

      if (editInstruction && editInstruction.trim()) {
        effectivePrompt = await synthesizeEditPrompt(
          parentRecord.prompt,
          editInstruction.trim()
        );
      } else if (!effectivePrompt) {
        effectivePrompt = parentRecord.prompt;
      }
    }
  }

  // Handle reference image conditioning with vision
  if (referenceImageUrl) {
    try {
      const referenceFeatures = await analyzeReferenceImage(
        referenceImageUrl,
        effectivePrompt
      );
      if (referenceFeatures) {
        effectivePrompt = `Featuring the exact visual subject from reference (${referenceFeatures}), ${effectivePrompt}`;
      }
    } catch (err) {
      console.log('Reference vision processing warning:', err.message);
    }
  }

  if (!effectivePrompt) {
    return NextResponse.json(
      { error: 'A prompt or edit instruction is required.' },
      { status: 400 }
    );
  }

  // Create record in database
  let generationRecord;
  try {
    generationRecord = await createGenerationRecord({
      userId,
      prompt: effectivePrompt,
      model: chosenModel,
      width: Number(width) || 1024,
      height: Number(height) || 1024,
      seed: seed !== undefined ? Number(seed) : -1,
      negativePrompt,
      parentId: validatedParentId,
      version: nextVersion,
    });
  } catch (err) {
    console.error('Failed to create generation record:', err.message);
    return NextResponse.json(
      { error: 'Failed to initialize generation record.' },
      { status: 500 }
    );
  }

  const startTime = Date.now();

  try {
    let imageUrl = '';
    let imagePath = '';
    let durationMs = 0;
    let finalModel = chosenModel;
    let finalSeed = seed !== undefined ? Number(seed) : -1;
    const finalWidth = Number(width) || 1024;
    const finalHeight = Number(height) || 1024;

    // Route request to chosen AI engine
    if (chosenModel.startsWith('@cf/') || chosenModel.startsWith('cloudflare/')) {
      const cfResult = await generateImageWithCloudflare({
        prompt: effectivePrompt,
        model: chosenModel.startsWith('cloudflare/') ? chosenModel.replace('cloudflare/', '@cf/') : chosenModel,
        width: finalWidth,
        height: finalHeight,
        seed: finalSeed,
        negativePrompt,
      });

      imageUrl = cfResult.stored.url;
      imagePath = cfResult.stored.filePath;
      durationMs = cfResult.durationMs;
      finalModel = cfResult.model;
      finalSeed = cfResult.seed;
    } else if (chosenModel.startsWith('dall-e') || chosenModel.startsWith('openai')) {
      const openaiResult = await generateImageWithOpenAI({
        prompt: effectivePrompt,
        model: chosenModel.replace('openai/', ''),
        quality,
        style,
        width: finalWidth,
        height: finalHeight,
      });

      imageUrl = openaiResult.stored.url;
      imagePath = openaiResult.stored.filePath;
      durationMs = openaiResult.durationMs;
      finalModel = openaiResult.model;
      finalSeed = openaiResult.seed;
    } else if (chosenModel.startsWith('hf/') || chosenModel.startsWith('huggingface/') || chosenModel.includes('stabilityai/')) {
      const hfResult = await generateImageWithHuggingFace({
        prompt: effectivePrompt,
        model: chosenModel,
        width: finalWidth,
        height: finalHeight,
        seed: finalSeed,
        negativePrompt,
      });

      imageUrl = hfResult.stored.url;
      imagePath = hfResult.stored.filePath;
      durationMs = hfResult.durationMs;
      finalModel = hfResult.model;
      finalSeed = hfResult.seed;
    } else if (chosenModel.includes('black-forest-labs') && !chosenModel.startsWith('@cf/')) {
      const nebiusResult = await generateImageWithNebius({
        prompt: effectivePrompt,
        model: chosenModel,
        width: finalWidth,
        height: finalHeight,
        numInferenceSteps: numInferenceSteps ? Number(numInferenceSteps) : undefined,
        seed: finalSeed,
        negativePrompt,
      });

      const stored = await saveBase64Image(nebiusResult.base64, 'canvas', 'webp');
      imageUrl = stored.url;
      imagePath = stored.filePath;
      durationMs = nebiusResult.durationMs;
      finalModel = nebiusResult.model;
      finalSeed = nebiusResult.seed;
    } else {
      // Default: Free Tier Flux
      const freeResult = await generateImageWithFreeTier({
        prompt: effectivePrompt,
        width: finalWidth,
        height: finalHeight,
        seed: finalSeed,
        negativePrompt,
      });

      imageUrl = freeResult.stored.url;
      imagePath = freeResult.stored.filePath;
      durationMs = freeResult.durationMs;
      finalModel = freeResult.model;
      finalSeed = freeResult.seed;
    }

    // Save completion to database
    await updateGenerationCompleted(generationRecord.id, {
      imageUrl,
      imagePath,
      durationMs,
    });

    return NextResponse.json(
      {
        success: true,
        generation: {
          id: generationRecord.id,
          status: 'COMPLETED',
          imageUrl,
          prompt: effectivePrompt,
          model: finalModel,
          width: finalWidth,
          height: finalHeight,
          seed: finalSeed,
          durationMs,
          parentId: validatedParentId,
          version: nextVersion,
          referenceImageUrl: referenceImageUrl || null,
          createdAt: generationRecord.created_at,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    const elapsed = Date.now() - startTime;
    const errorMessage = error.message || 'Image generation failed.';
    console.error('Image generation failed:', errorMessage);

    await updateGenerationFailed(generationRecord.id, errorMessage, elapsed);

    return NextResponse.json(
      {
        error: errorMessage,
        generationId: generationRecord.id,
        status: 'FAILED',
      },
      { status: 500 }
    );
  }
}
