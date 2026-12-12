import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * GET /api/cron/keep-alive
 *
 * Scheduled cron job — runs every 3 days via Vercel Cron.
 * Sends a lightweight read-only HEAD count query to Supabase to keep the
 * database active and verify connectivity + latency.
 * Performs NO writes, NO deletes, and returns zero rows.
 */
export async function GET(req: NextRequest) {
  const isVercelCron = req.headers.get('x-vercel-cron') === '1';
  const authHeader   = req.headers.get('authorization') || '';
  const isAuthorized =
    env.NODE_ENV === 'development' ||
    (env.CRON_SECRET ? authHeader === `Bearer ${env.CRON_SECRET}` : isVercelCron);

  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const startedAt = Date.now();
  const timestamp = new Date(startedAt).toISOString();

  try {
    // Lightweight HEAD-only count query (transfers 0 rows, registers real DB activity)
    const { error } = await supabaseAdmin
      .from('schools')
      .select('id', { count: 'exact', head: true });

    const latencyMs = Date.now() - startedAt;

    if (error) {
      console.error('[keep-alive] Supabase ping failed:', error.message);
      return NextResponse.json(
        {
          status: 'error',
          message: 'Supabase ping failed',
          detail: error.message,
          latencyMs,
          timestamp,
        },
        { status: 500, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    console.log(`[keep-alive] Supabase healthy (${latencyMs}ms) at ${timestamp}`);

    return NextResponse.json(
      {
        status: 'ok',
        message: 'Supabase keep-alive ping successful. Project is active and healthy.',
        latencyMs,
        timestamp,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('[keep-alive] Uncaught error:', err);
    return NextResponse.json(
      {
        status: 'error',
        message: 'Unexpected error during keep-alive ping',
        detail: String(err),
        latencyMs: Date.now() - startedAt,
        timestamp,
      },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
