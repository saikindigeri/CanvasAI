/**
 * Version Lineage API Endpoint
 * ----------------------------
 * Returns the full version history chain (Original -> Edit 1 -> Edit 2)
 * for a given generation record ID.
 */

import { NextResponse } from 'next/server';
import { getVersionLineage } from '@/lib/services/generations';

export async function GET(_request, context) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: 'Generation ID is required' }, { status: 400 });
    }

    const lineage = await getVersionLineage(id);

    return NextResponse.json({ lineage }, { status: 200 });
  } catch (error) {
    console.error('[API Version Lineage Error]:', error.message);
    return NextResponse.json(
      { error: 'Failed to retrieve version lineage tree' },
      { status: 500 }
    );
  }
}
