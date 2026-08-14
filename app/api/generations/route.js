import { NextResponse } from 'next/server';
import { listGenerations } from '@/lib/services/generations';
import { auth } from '@clerk/nextjs/server';

export async function GET(req) {
  try {
    let userId = 'guest';
    try {
      const authResult = await auth();
      if (authResult?.userId) {
        userId = authResult.userId;
      }
    } catch {
      // Clerk keys not configured or unauthenticated guest session
    }

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const status = searchParams.get('status') || undefined;

    const generations = await listGenerations({
      userId,
      status,
      limit,
    });

    return NextResponse.json({ generations }, { status: 200 });
  } catch (error) {
    console.error('[API Generations List Error]:', error.message);
    return NextResponse.json(
      { error: 'Failed to fetch generation history' },
      { status: 500 }
    );
  }
}
