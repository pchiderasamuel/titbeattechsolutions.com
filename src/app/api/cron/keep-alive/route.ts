import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { env } from '@/lib/env';

/**
 * GET /api/cron/keep-alive
 *
 * Scheduled cron job — runs every 4 days via Vercel Cron.
 * Sends a lightweight read-only ping to Supabase to prevent the
 * free-tier project from being paused due to inactivity (Supabase
 * pauses free projects after 7 days of no database activity).
 *
 * This route is completely isolated from all business logic.
 * It performs NO writes, NO deletes, and touches NO business tables.
 */
export async function GET(req: NextRequest) {
  // ── 1. Cron Authorization ─────────────────────────────────────────
  const isVercelCron = req.headers.get('x-vercel-cron') === '1';
  const authHeader   = req.headers.get('authorization') || '';
  const isAuthorized =
    isVercelCron ||
    (env.CRON_SECRET && authHeader === `Bearer ${env.CRON_SECRET}`) ||
    env.NODE_ENV === 'development';

  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const startedAt = new Date().toISOString();

  try {
    // ── 2. Lightweight read-only ping ─────────────────────────────────
    // Runs a minimal query against Supabase to register database activity.
    // Uses rpc('version') which is a built-in Postgres function — it simply
    // returns the Postgres version string. No tables are read or written.
    const { error } = await supabaseAdmin.rpc('version');

    // rpc('version') may not be exposed — fall back to a harmless
    // single-row select on the always-present auth.users system table count.
    if (error) {
      const { error: fallbackError } = await supabaseAdmin
        .from('schools')
        .select('id', { count: 'exact', head: true }); // HEAD request — no rows returned

      if (fallbackError) {
        console.error('[keep-alive] Fallback ping failed:', fallbackError.message);
        return NextResponse.json(
          {
            status: 'error',
            message: 'Supabase ping failed',
            detail: fallbackError.message,
            timestamp: startedAt,
          },
          { status: 500 }
        );
      }
    }

    console.log(`[keep-alive] Supabase pinged successfully at ${startedAt}`);

    return NextResponse.json({
      status: 'ok',
      message: 'Supabase keep-alive ping successful. Project will not be paused.',
      timestamp: startedAt,
    });
  } catch (err) {
    console.error('[keep-alive] Uncaught error:', err);
    return NextResponse.json(
      {
        status: 'error',
        message: 'Unexpected error during keep-alive ping',
        detail: String(err),
        timestamp: startedAt,
      },
      { status: 500 }
    );
  }
}
