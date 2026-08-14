import { NextResponse } from 'next/server';
import { getGenerationById, deleteGenerationRecord } from '@/lib/services/generations';

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: 'Generation ID is required' }, { status: 400 });
    }

    const generation = await getGenerationById(id);
    if (!generation) {
      return NextResponse.json({ error: 'Generation not found' }, { status: 404 });
    }

    return NextResponse.json({ generation }, { status: 200 });
  } catch (error) {
    console.error('[API Generation Get Error]:', error.message);
    return NextResponse.json(
      { error: 'Failed to retrieve generation record' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: 'Generation ID is required' }, { status: 400 });
    }

    const deleted = await deleteGenerationRecord(id);
    return NextResponse.json({ success: deleted }, { status: 200 });
  } catch (error) {
    console.error('[API Generation Delete Error]:', error.message);
    return NextResponse.json(
      { error: 'Failed to delete generation record' },
      { status: 500 }
    );
  }
}
