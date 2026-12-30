import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import { getCircuitStates } from '@/backend/lib/circuitBreaker';

export const dynamic = 'force-dynamic';

/**
 * GET /api/health
 * Health-check endpoint for Load Balancers, Uptime Monitors, and CI/CD Auto-Rollback.
 */
export async function GET() {
  const startedAt = Date.now();
  let dbStatus: 'up' | 'down' = 'down';

  try {
    const conn = await connectToDatabase();
    if (conn.connection.db) {
      await conn.connection.db.admin().ping();
      dbStatus = 'up';
    }
  } catch {
    dbStatus = 'down';
  }

  const latencyMs = Date.now() - startedAt;
  const circuits = getCircuitStates();
  const isHealthy = dbStatus === 'up';

  return NextResponse.json(
    {
      status: isHealthy ? 'ok' : 'degraded',
      db: dbStatus,
      latencyMs,
      circuits,
      timestamp: new Date().toISOString(),
    },
    {
      status: isHealthy ? 200 : 503,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
