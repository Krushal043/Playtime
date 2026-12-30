import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Order from '@/backend/models/Order';
import { hasNoSqlInjection, verifyWebhookSignature } from '@/backend/lib/security';

export const dynamic = 'force-dynamic';

/**
 * POST /api/webhooks/razorpay
 * Verifies `x-razorpay-signature` using RAZORPAY_WEBHOOK_SECRET over the raw body
 * so forged/spoofed webhook payloads are rejected immediately.
 */
export async function POST(request: Request) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!secret) {
      return NextResponse.json(
        { success: false, message: 'Webhook secret not configured on server.' },
        { status: 503 }
      );
    }

    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    if (!verifyWebhookSignature(rawBody, signature, secret)) {
      return NextResponse.json(
        { success: false, message: 'Invalid webhook signature.' },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody);
    if (hasNoSqlInjection(payload)) {
      return NextResponse.json({ success: false, message: 'Invalid payload.' }, { status: 400 });
    }

    const event = String(payload?.event || '');
    const paymentEntity = payload?.payload?.payment?.entity;
    const orderNoteId =
      paymentEntity?.notes?.orderId ||
      payload?.payload?.order?.entity?.receipt ||
      '';

    if (!orderNoteId) {
      return NextResponse.json({ success: true, ignored: true });
    }

    await connectToDatabase();

    if (event === 'payment.captured' || event === 'order.paid') {
      await Order.findOneAndUpdate(
        { orderId: String(orderNoteId).trim() },
        { $set: { paymentStatus: 'paid' } }
      );
    } else if (event === 'payment.failed') {
      await Order.findOneAndUpdate(
        { orderId: String(orderNoteId).trim(), paymentStatus: 'pending' },
        { $set: { paymentStatus: 'failed' } }
      );
    } else if (event === 'refund.processed') {
      await Order.findOneAndUpdate(
        { orderId: String(orderNoteId).trim() },
        { $set: { paymentStatus: 'refunded' } }
      );
    }

    return NextResponse.json({ success: true, event });
  } catch (error: any) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Webhook error' },
      { status: 500 }
    );
  }
}
