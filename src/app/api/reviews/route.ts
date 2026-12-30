import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Review from '@/backend/models/Review';
import { checkRateLimit } from '@/backend/lib/auth';
import { getClientIp, hasNoSqlInjection, claimRequestLock } from '@/backend/lib/security';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = (searchParams.get('productId') || '').trim();
    if (!productId) {
      return NextResponse.json({ success: true, reviews: [] });
    }

    await connectToDatabase();
    const reviews = await Review.find({ productId, isApproved: true })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    return NextResponse.json(
      { success: true, reviews },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    );
  } catch (error: any) {
    return NextResponse.json({ success: true, reviews: [] });
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'submit-review', 5, 300);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, message: 'Too many review submissions. Please wait a few minutes.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    if (hasNoSqlInjection(body)) {
      return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });
    }

    const productId = String(body.productId || '').trim().slice(0, 80);
    const productName = String(body.productName || '').trim().slice(0, 120);
    const customerName = String(body.customerName || '').trim().slice(0, 60);
    const customerPhone = String(body.customerPhone || '').trim().slice(0, 20);
    const title = String(body.title || '').trim().slice(0, 100);
    const comment = String(body.comment || '').trim().slice(0, 600);
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

    if (!productId || !customerName || !title || !comment) {
      return NextResponse.json(
        { success: false, message: 'Name, review title, and comment are required.' },
        { status: 400 }
      );
    }

    if (!claimRequestLock(`review:${ip}:${productId}:${title.toLowerCase()}`, 10000)) {
      return NextResponse.json(
        { success: false, message: 'Duplicate review submission ignored.' },
        { status: 409 }
      );
    }

    await connectToDatabase();
    const review = await Review.create({
      productId,
      productName,
      customerName,
      customerPhone,
      rating,
      title,
      comment,
      isApproved: false,
    });

    return NextResponse.json({
      success: true,
      review,
      message: 'Thank you! Your review has been submitted for approval.',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
