import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Product from '@/backend/models/Product';
import Order from '@/backend/models/Order';
import Coupon from '@/backend/models/Coupon';
import Setting from '@/backend/models/Setting';
import VideoReel from '@/backend/models/VideoReel';
import { verifyAdminRequest } from '@/backend/lib/auth';
import { timingSafeEqualStr } from '@/backend/lib/security';

export const dynamic = 'force-dynamic';

async function isAuthorized(request: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get('authorization') || '';
  if (cronSecret && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (timingSafeEqualStr(token, cronSecret)) {
      return true;
    }
  }
  const admin = await verifyAdminRequest(request);
  return Boolean(admin);
}

/**
 * GET /api/cron/backup
 * Protected endpoint for scheduled daily backups (Vercel Cron / GitHub Actions)
 * or manual admin snapshot download.
 */
export async function GET(request: NextRequest) {
  try {
    if (!(await isAuthorized(request))) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const [products, orders, coupons, settings, videos] = await Promise.all([
      Product.find({}).lean(),
      Order.find({}).lean(),
      Coupon.find({}).lean(),
      Setting.find({}).lean(),
      VideoReel.find({}).lean(),
    ]);

    const snapshot = {
      createdAt: new Date().toISOString(),
      counts: {
        products: products.length,
        orders: orders.length,
        coupons: coupons.length,
        settings: settings.length,
        videos: videos.length,
      },
      collections: {
        products,
        orders,
        coupons,
        settings,
        videos,
      },
    };

    const stamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(JSON.stringify(snapshot, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="raftaar-backup-${stamp}.json"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: any) {
    console.error('Cron backup error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Backup failed' },
      { status: 500 }
    );
  }
}
