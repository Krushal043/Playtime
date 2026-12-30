import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import AbandonedCart from '@/backend/models/AbandonedCart';
import { checkRateLimit } from '@/backend/lib/auth';
import { getClientIp, hasNoSqlInjection, normalizeIndianPhone } from '@/backend/lib/security';
import { enqueueBackgroundTask } from '@/backend/lib/queue';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'abandoned-cart', 20, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json({ success: false }, { status: 429 });
    }

    const body = await request.json();
    if (hasNoSqlInjection(body)) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const rawPhone = String(body.phone || '').trim();
    const phone = normalizeIndianPhone(rawPhone);
    if (phone.length !== 10) {
      return NextResponse.json({ success: false, message: 'Valid 10-digit phone required' }, { status: 400 });
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      return NextResponse.json({ success: false, message: 'Empty items' }, { status: 400 });
    }

    const items = rawItems.slice(0, 20).map((it: any) => ({
      productId: String(it.productId || '').slice(0, 80),
      productName: String(it.productName || '').slice(0, 120),
      packLabel: String(it.packLabel || 'Single Pack').slice(0, 60),
      quantity: Math.max(1, Number(it.quantity) || 1),
      price: Math.max(0, Number(it.price) || 0),
    }));

    const subtotal = Number(body.subtotal) || 0;
    const name = body.name ? String(body.name).trim().slice(0, 80) : undefined;
    const email = body.email ? String(body.email).trim().slice(0, 100) : undefined;

    enqueueBackgroundTask('abandoned-cart', { phone }, async () => {
      await connectToDatabase();
      await AbandonedCart.findOneAndUpdate(
        { phone },
        {
          $set: {
            ...(name ? { name } : {}),
            ...(email ? { email } : {}),
            items,
            subtotal,
            status: 'abandoned',
          },
        },
        { upsert: true }
      );
    });

    return NextResponse.json({ success: true, queued: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
