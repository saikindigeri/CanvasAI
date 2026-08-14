import { NextResponse } from 'next/server';
import { getVersionLineage } from '@/lib/services/generations';

// Returns version history lineage for a generation
export async function GET(_request, context) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: 'Generation ID is required' }, { status: 400 });
    }

    const lineage = await getVersionLineage(id);

    return NextResponse.json({ lineage }, { status: 200 });
  } catch (error) {
    console.error('Error fetching version lineage:', error.message);
    return NextResponse.json(
      { error: 'Failed to retrieve version lineage' },
      { status: 500 }
    );
  }
}
