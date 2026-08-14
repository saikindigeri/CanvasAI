import { NextResponse } from 'next/server';
import { getImageFromStorage } from '@/lib/services/storage';

export async function GET(_request, context) {
  try {
    const { filename } = await context.params;

    if (!filename) {
      return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
    }

    const image = await getImageFromStorage(filename);
    if (!image) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    return new NextResponse(image.buffer, {
      status: 200,
      headers: {
        'Content-Type': image.mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Length': image.buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('[Storage Route Error]:', error.message);
    return NextResponse.json({ error: 'Failed to retrieve image' }, { status: 500 });
  }
}
