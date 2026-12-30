import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import ErrorLog from '@/backend/models/ErrorLog';
import { checkRateLimit } from '@/backend/lib/auth';
import { getClientIp, hasNoSqlInjection } from '@/backend/lib/security';
import { enqueueBackgroundTask } from '@/backend/lib/queue';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'error-report', 20, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json({ success: false }, { status: 429 });
    }

    const body = await request.json();
    if (hasNoSqlInjection(body)) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const message = String(body.message || 'Unknown runtime error').slice(0, 500);
    const source = body.source === 'backend' ? 'backend' : 'frontend';
    const stack = body.stack ? String(body.stack).slice(0, 2000) : undefined;
    const url = body.url ? String(body.url).slice(0, 300) : undefined;
    const digest = body.digest ? String(body.digest).slice(0, 100) : undefined;

    enqueueBackgroundTask('error-log', { source, message }, async () => {
      await connectToDatabase();
      await ErrorLog.findOneAndUpdate(
        { message, source, resolved: false },
        {
          $set: {
            ...(stack ? { stack } : {}),
            ...(url ? { url } : {}),
            ...(digest ? { digest } : {}),
            lastSeenAt: new Date(),
          },
          $inc: { occurrences: 1 },
        },
        { upsert: true }
      );
    });

    return NextResponse.json({ success: true, queued: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
