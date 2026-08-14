/**
 * Reference Image Upload API Endpoint
 * -----------------------------------
 * Receives multipart FormData reference images, validates file size (max 5MB)
 * and verifies true MIME magic byte signatures to prevent malicious uploads.
 * Saves validated images to local disk storage and returns access URL.
 */

import { NextResponse } from 'next/server';
import { saveBufferImage } from '@/lib/services/storage';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB limit

/**
 * Validates binary magic byte headers for image files.
 * Never trusts client MIME type or file extension alone.
 */
function getValidImageExtension(buffer) {
  if (buffer.length < 4) return null;

  // PNG magic bytes: 89 50 4E 47
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }

  // JPEG magic bytes: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }

  // WebP magic bytes: 'RIFF' .... 'WEBP'
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 && // R
    buffer[1] === 0x49 && // I
    buffer[2] === 0x46 && // F
    buffer[3] === 0x46 && // F
    buffer[8] === 0x57 && // W
    buffer[9] === 0x45 && // E
    buffer[10] === 0x42 && // B
    buffer[11] === 0x50 // P
  ) {
    return 'webp';
  }

  return null;
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { error: 'No image file provided in request.' },
        { status: 400 }
      );
    }

    // 1. Validate File Size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File size exceeds maximum allowed limit of 5MB.' },
        { status: 400 }
      );
    }

    // 2. Read file to binary Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 3. Validate true magic byte header
    const validExtension = getValidImageExtension(buffer);
    if (!validExtension) {
      return NextResponse.json(
        { error: 'Invalid or unsupported image file format. Allowed: JPG, PNG, WebP.' },
        { status: 400 }
      );
    }

    // 4. Save to local disk storage
    const stored = await saveBufferImage(buffer, 'reference', validExtension);

    return NextResponse.json(
      {
        success: true,
        url: stored.url,
        filename: stored.filename,
        sizeBytes: stored.sizeBytes,
        mimeType: stored.mimeType,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Upload API Error]:', error.message);
    return NextResponse.json(
      { error: error.message || 'Failed to upload reference image.' },
      { status: 500 }
    );
  }
}
