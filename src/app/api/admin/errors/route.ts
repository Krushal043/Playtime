import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import ErrorLog from '@/backend/models/ErrorLog';
import { verifyAdminRequest } from '@/backend/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const errors = await ErrorLog.find({}).sort({ resolved: 1, lastSeenAt: -1 }).limit(100).lean();
    return NextResponse.json({ success: true, errors });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const id = String(body._id || body.id || '').trim();
    if (!id) {
      return NextResponse.json({ success: false, message: 'Error ID required' }, { status: 400 });
    }

    await connectToDatabase();
    const updated = await ErrorLog.findByIdAndUpdate(
      id,
      { resolved: Boolean(body.resolved) },
      { new: true }
    );
    return NextResponse.json({ success: true, errorLog: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, message: 'Error ID required' }, { status: 400 });
    }

    await connectToDatabase();
    await ErrorLog.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
