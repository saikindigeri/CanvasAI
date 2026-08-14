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
    console.error('Error getting generation:', error.message);
    return NextResponse.json(
      { error: 'Failed to retrieve generation' },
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
    console.error('Error deleting generation:', error.message);
    return NextResponse.json(
      { error: 'Failed to delete generation' },
      { status: 500 }
    );
  }
}
