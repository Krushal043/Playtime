import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Product from '@/models/Product';
import { checkRateLimit } from '@/lib/auth';
import { getClientIp } from '@/lib/security';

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

    await connectToDatabase();

    const updated = await Product.findOneAndUpdate(
      { id },
      { $inc: { viewCount: 1 } },
      { new: true, projection: { id: 1, viewCount: 1 } }
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      id: updated.id,
      viewCount: updated.viewCount ?? 1,
    });
  } catch (error) {
    console.error('Failed to increment product view count:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to record view' },
      { status: 500 }
    );
  }
}
