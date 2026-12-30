import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import AbandonedCart from '@/backend/models/AbandonedCart';
import { verifyAdminRequest } from '@/backend/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const carts = await AbandonedCart.find({}).sort({ updatedAt: -1 }).limit(100).lean();
    return NextResponse.json({ success: true, carts });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
