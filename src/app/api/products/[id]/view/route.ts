import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Product from '@/backend/models/Product';
import { checkRateLimit } from '@/backend/lib/auth';
import { getClientIp } from '@/backend/lib/security';
import { enqueueBackgroundTask } from '@/backend/lib/queue';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'product-view', 30, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many requests' },
        { status: 429 }
      );
    }

    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing product id' }, { status: 400 });
    }

    enqueueBackgroundTask('product-view', { id }, async () => {
      await connectToDatabase();
      await Product.findOneAndUpdate({ id }, { $inc: { viewCount: 1 } });
    });

    return NextResponse.json({
      success: true,
      id,
      queued: true,
    });
  } catch (error) {
    console.error('Failed to queue product view count:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to record view' },
      { status: 500 }
    );
  }
}
