import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Order from '@/backend/models/Order';
import Product from '@/backend/models/Product';
import Coupon from '@/backend/models/Coupon';
import Customer from '@/backend/models/Customer';
import { verifyAdminRequest } from '@/backend/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = await verifyAdminRequest(request);
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const [totalOrders, productsCount, couponsCount, customersCount, orders, products] =
      await Promise.all([
        Order.countDocuments(),
        Product.countDocuments(),
        Coupon.countDocuments(),
        Customer.countDocuments(),
        Order.find({}).sort({ createdAt: -1 }).lean(),
        Product.find({}, 'id name basePrice stockCount inStock viewCount image').lean(),
      ]);

    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    let totalRevenue = 0;
    let todayRevenue = 0;
    let todayOrders = 0;
    let weekRevenue = 0;
    let weekOrders = 0;
    let codCount = 0;
    let codRevenue = 0;
    let prepaidCount = 0;
    let prepaidRevenue = 0;
    let pendingFulfillments = 0;
    let deliveredCount = 0;

    const productSalesMap = new Map<
      string,
      { productId: string; productName: string; unitsSold: number; revenue: number }
    >();

    for (const o of orders as any[]) {
      const amt = Number(o.pricing?.totalAmount || 0);
      const created = new Date(o.createdAt);
      totalRevenue += amt;

      if (created >= startOfToday) {
        todayOrders += 1;
        todayRevenue += amt;
      }
      if (created >= sevenDaysAgo) {
        weekOrders += 1;
        weekRevenue += amt;
      }

      if (o.paymentMethod === 'COD') {
        codCount += 1;
        codRevenue += amt;
      } else {
        prepaidCount += 1;
        prepaidRevenue += amt;
      }

      if (o.fulfillmentStatus === 'pending' || o.fulfillmentStatus === 'confirmed') {
        pendingFulfillments += 1;
      } else if (o.fulfillmentStatus === 'delivered') {
        deliveredCount += 1;
      }

      if (Array.isArray(o.items)) {
        for (const it of o.items) {
          const pid = it.productId || it.productName;
          const prev = productSalesMap.get(pid) || {
            productId: pid,
            productName: it.productName || pid,
            unitsSold: 0,
            revenue: 0,
          };
          const qty = Number(it.quantity || 1);
          prev.unitsSold += qty;
          prev.revenue += Number(it.price || 0) * qty;
          productSalesMap.set(pid, prev);
        }
      }
    }

    const topSellingProducts = Array.from(productSalesMap.values())
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    const lowStockProducts = (products as any[])
      .filter((p) => !p.inStock || (typeof p.stockCount === 'number' && p.stockCount <= 15))
      .slice(0, 6);

    const recentOrders = orders.slice(0, 5);

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders,
        productsCount,
        couponsCount,
        customersCount,
        pendingFulfillments,
        deliveredCount,
        averageOrderValue: totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0,
        todayRevenue,
        todayOrders,
        weekRevenue,
        weekOrders,
        codCount,
        codRevenue,
        prepaidCount,
        prepaidRevenue,
      },
      topSellingProducts,
      lowStockProducts,
      recentOrders,
    });
  } catch (error: any) {
    console.error('Stats error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
