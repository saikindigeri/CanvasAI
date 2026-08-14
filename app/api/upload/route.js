import { NextResponse } from 'next/server';
import { saveBufferImage } from '@/lib/services/storage';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// Checks binary file header magic bytes
function getValidImageExtension(buffer) {
  if (buffer.length < 4) return null;

  // PNG
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'png';
  }
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // WebP
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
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
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds 5MB limit.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const validExtension = getValidImageExtension(buffer);
    if (!validExtension) {
      return NextResponse.json(
        { error: 'Invalid image format. Supported: JPG, PNG, WebP.' },
        { status: 400 }
      );
    }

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
    console.error('Upload error:', error.message);
    return NextResponse.json(
      { error: error.message || 'Failed to upload image.' },
      { status: 500 }
    );
  }
}
