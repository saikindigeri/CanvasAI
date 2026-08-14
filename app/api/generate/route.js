/**
 * Image Generation & Editing API Endpoint
 * ---------------------------------------
 * Handles initial image synthesis, iterative version editing, and reference conditioning.
 * Routes requests to:
 * 1. OpenAI Image Models (GPT-Image 1.5, GPT-Image 1, Mini)
 * 2. Free Tier Flux Engine (Zero Cost & Fast)
 * 3. Nebius AI Studio (Flux Dev / Schnell)
 *
 * Uses:
 * - GPT-4o Multimodal Vision to analyze user-uploaded reference images.
 * - AI Prompt Rewriter to intelligently merge edit instructions and place new subjects at the front.
 */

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

export const maxDuration = 60; // Up to 60s timeout for image synthesis

export async function POST(req) {
  let userId = 'guest';

  // Resilient authentication check
  try {
    const authResult = await auth();
    if (authResult?.userId) {
      userId = authResult.userId;
    }
  } catch {
    // Clerk not configured or local development guest session
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body in request.' }, { status: 400 });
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

  // 1. If an iterative edit is requested, fetch parent record and use AI to merge/replace subjects
  if (parentId) {
    const parentRecord = await getGenerationById(parentId);
    if (parentRecord) {
      validatedParentId = parentRecord.id;
      nextVersion = (parentRecord.version || 1) + 1;

      // If user didn't explicitly override the model in the edit modal, inherit parent's model
      if (!body.model || body.model === 'flux-free') {
        chosenModel = parentRecord.model || 'flux-free';
      }

      // Intelligently synthesize edit instructions with LLM rewriter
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

  // 2. If a reference image is provided, analyze its exact visual features via GPT-4o Multimodal Vision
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
      console.warn('[Reference Vision Processing Warning]:', err.message);
    }
  }

  if (!effectivePrompt) {
    return NextResponse.json(
      { error: 'A valid text prompt, reference image, or edit instruction is required.' },
      { status: 400 }
    );
  }

  // Create initial generation record in DB with PROCESSING status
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
    console.error('[Generate Route] Failed to create initial record:', err.message);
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

    // Check Provider Routing
    if (chosenModel.startsWith('@cf/') || chosenModel.startsWith('cloudflare/')) {
      // 1. Cloudflare Workers AI (Flux 1 Schnell / SDXL Lightning - 10k/day Free)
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
      // 2. OpenAI Image Models (GPT-Image 1.5, GPT-Image 1, Mini)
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
      // 3. Hugging Face Serverless Inference API (FLUX.1-schnell / SDXL)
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
      // 4. Nebius AI Studio Generator (Flux Dev / Schnell)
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
      // 5. Free Tier Flux Generator (Pollinations / Zero-Cost)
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

    // Update generation record to COMPLETED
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
    console.error('[Generate Route Failed]:', errorMessage);

    // Update generation record to FAILED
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
