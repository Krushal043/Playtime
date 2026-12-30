import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Customer from '@/backend/models/Customer';
import { verifyCustomerRequest } from '@/backend/lib/auth';

/**
 * GET /api/my/profile
 * Row-Level Security: strictly returns only the authenticated customer's own profile & activity.
 */
export async function GET(request: Request) {
  try {
    const session = await verifyCustomerRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const customer = await Customer.findOne({ phone: session.phone }).lean();

    return NextResponse.json({
      success: true,
      customer: customer || {
        phone: session.phone,
        email: session.email || '',
        name: 'Raftaar Member',
        viewedProducts: [],
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
