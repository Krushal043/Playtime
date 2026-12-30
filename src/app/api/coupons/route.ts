import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Coupon from '@/backend/models/Coupon';
import { withCircuitBreaker } from '@/backend/lib/circuitBreaker';

const FALLBACK_COUPONS = [
  { code: 'PLAY10', discountType: 'percentage', discountValue: 10, minSpend: 0 },
  { code: 'MATCH10', discountType: 'percentage', discountValue: 10, minSpend: 499 },
  { code: 'VIP20', discountType: 'percentage', discountValue: 20, minSpend: 999 },
];

export async function GET() {
  try {
    const coupons = await withCircuitBreaker(
      'mongodb',
      async () => {
        await connectToDatabase();
        const now = new Date();
        const docs = await Coupon.find({
          isActive: true,
          $or: [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gt: now } }],
        })
          .select('code discountType discountValue minSpend -_id')
          .sort({ discountValue: 1 })
          .lean();
        return docs && docs.length > 0 ? docs : FALLBACK_COUPONS;
      },
      () => FALLBACK_COUPONS
    );

    return NextResponse.json(
      { success: true, coupons },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    );
  } catch {
    return NextResponse.json({ success: true, coupons: FALLBACK_COUPONS });
  }
}
