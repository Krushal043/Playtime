import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Customer from '@/backend/models/Customer';
import { checkRateLimit, createCustomerToken, CUSTOMER_COOKIE_NAME } from '@/backend/lib/auth';
import { getClientIp, hasNoSqlInjection, normalizeIndianPhone } from '@/backend/lib/security';
import { enqueueBackgroundTask } from '@/backend/lib/queue';

/**
 * POST /api/customers
 * Records customer login or per-user product interaction in MongoDB
 * so the Admin Panel can see who logged in and which products they viewed.
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'customer-activity', 40, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json({ success: false }, { status: 429 });
    }

    const body = await request.json();
    if (hasNoSqlInjection(body)) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const rawIdentifier = String(body.phone || body.email || '').trim();
    if (!rawIdentifier) {
      return NextResponse.json({ success: false, message: 'Phone or email required' }, { status: 400 });
    }

    const normalized = rawIdentifier.includes('@')
      ? rawIdentifier.toLowerCase().slice(0, 100)
      : normalizeIndianPhone(rawIdentifier).slice(0, 20) || rawIdentifier.slice(0, 20);

    const action = String(body.action || 'login');
    const name = body.name ? String(body.name).trim().slice(0, 80) : undefined;
    const email = body.email ? String(body.email).trim().toLowerCase().slice(0, 100) : undefined;
    const productId = body.productId ? String(body.productId).trim().slice(0, 80) : '';
    const productName = body.productName ? String(body.productName).trim().slice(0, 120) : '';

    enqueueBackgroundTask('customer-activity', { action, identifier: normalized }, async () => {
      await connectToDatabase();

      if (action === 'view' && productId) {
        await Customer.findOneAndUpdate(
          { phone: normalized },
          {
            $setOnInsert: {
              name: name || 'Raftaar Member',
              ...(email ? { email } : {}),
              loginCount: 1,
              lastLoginAt: new Date(),
            },
            $push: {
              viewedProducts: {
                $each: [{ productId, productName: productName || productId, viewedAt: new Date() }],
                $position: 0,
                $slice: 25,
              },
            },
          },
          { upsert: true }
        );
        return;
      }

      await Customer.findOneAndUpdate(
        { phone: normalized },
        {
          $set: {
            lastLoginAt: new Date(),
            ...(name ? { name } : {}),
            ...(email ? { email } : {}),
          },
          $setOnInsert: {
            ...(!name ? { name: 'Raftaar Member' } : {}),
          },
          $inc: { loginCount: 1 },
        },
        { upsert: true }
      );
    });

    const response = NextResponse.json({ success: true, queued: true });

    if (action === 'login') {
      const sessionToken = await createCustomerToken({
        phone: normalized,
        ...(email ? { email } : {}),
      });
      const isHttps =
        request.headers.get('x-forwarded-proto') === 'https' ||
        request.url.startsWith('https://');
      response.cookies.set(CUSTOMER_COOKIE_NAME, sessionToken, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 14,
        path: '/',
      });
    }

    return response;
  } catch (error) {
    console.error('Customer activity error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(CUSTOMER_COOKIE_NAME);
  return NextResponse.json({ success: true });
}
