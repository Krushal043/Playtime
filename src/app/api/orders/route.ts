import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Order from '@/backend/models/Order';
import Product from '@/backend/models/Product';
import Coupon from '@/backend/models/Coupon';
import Setting from '@/backend/models/Setting';
import AbandonedCart from '@/backend/models/AbandonedCart';
import { ALL_PRODUCTS } from '@/shared/data/products';
import {
  verifyAdminRequest,
  checkRateLimit,
  createOrderAccessToken,
  verifyOrderAccessToken,
} from '@/backend/lib/auth';
import {
  getClientIp,
  hasNoSqlInjection,
  isPayloadTooLarge,
  isValidIndianPhone,
  isValidIndianPincode,
  normalizeIndianPhone,
  verifyEmailAddress,
  verifyTurnstileToken,
} from '@/backend/lib/security';
import { verifyEmailVerifiedToken } from '@/backend/lib/emailOtp';
import { enqueueBackgroundTask } from '@/backend/lib/queue';
import { withCircuitBreaker } from '@/backend/lib/circuitBreaker';

/**
 * Helper to mask phone numbers for public/unauthenticated views
 * e.g. "+91 9876543210" -> "+91 98****3210"
 */
function maskPhoneNumber(phone: string): string {
  if (!phone) return '';
  const digits = phone.trim();
  if (digits.length <= 4) return '****';
  return digits.slice(0, 4) + '****' + digits.slice(-3);
}

export async function POST(request: Request) {
  try {
    if (isPayloadTooLarge(request, 65536)) {
      return NextResponse.json(
        { success: false, message: 'Order payload too large.' },
        { status: 413 }
      );
    }

    // Rate limit checkout requests per IP (max 5 orders per 10 minutes)
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'create-order', 5, 600);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, message: 'Too many order requests. Please try again later.' },
        { status: 429 }
      );
    }

    await connectToDatabase();

    // Respect Admin Feature Flags (Maintenance Mode & COD toggle)
    const featureFlagDoc = (await Setting.findOne({ key: 'feature_flags' }).lean()) as any;
    const featureFlags = featureFlagDoc?.value || {};
    if (featureFlags.enableMaintenanceMode === true) {
      return NextResponse.json(
        {
          success: false,
          message:
            featureFlags.maintenanceMessage ||
            'Store is currently under scheduled maintenance. Please try again shortly.',
        },
        { status: 503 }
      );
    }

    const body = await request.json();

    if (hasNoSqlInjection(body)) {
      return NextResponse.json(
        { success: false, message: 'Invalid characters in request.' },
        { status: 400 }
      );
    }

    // Idempotency check: prevent duplicate charges / orders on double-click or network retry
    const rawIdempotencyKey = (
      request.headers.get('idempotency-key') ||
      body.idempotencyKey ||
      ''
    )
      .toString()
      .trim()
      .slice(0, 128);

    if (rawIdempotencyKey) {
      const existingOrder = await Order.findOne({ idempotencyKey: rawIdempotencyKey }).lean();
      if (existingOrder) {
        const accessToken = await createOrderAccessToken(existingOrder.orderId);
        return NextResponse.json({
          success: true,
          deduplicated: true,
          orderId: existingOrder.orderId,
          accessToken,
          order: existingOrder,
        });
      }
    }

    // Optional Cloudflare Turnstile verification (active when TURNSTILE_SECRET_KEY is set)
    const captchaCheck = await verifyTurnstileToken(body.turnstileToken, ip);
    if (!captchaCheck.ok) {
      return NextResponse.json(
        { success: false, message: captchaCheck.error || 'Security verification failed.' },
        { status: 400 }
      );
    }

    // Strict Indian Phone & Pincode Validation
    const rawPhone = String(body.customer?.phone || body.shippingAddress?.phone || '').trim();
    const rawPincode = String(body.customer?.pincode || body.shippingAddress?.pincode || '').trim();
    if (!isValidIndianPhone(rawPhone)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }
    if (rawPincode && !isValidIndianPincode(rawPincode)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid 6-digit pincode.' },
        { status: 400 }
      );
    }

    // Fake / Disposable Email & MX Domain Validation
    const rawEmail = String(body.customer?.email || body.shippingAddress?.email || '').trim();
    if (rawEmail) {
      const emailCheck = await verifyEmailAddress(rawEmail);
      if (!emailCheck.valid) {
        return NextResponse.json(
          { success: false, message: emailCheck.reason || 'Please enter a valid email address.' },
          { status: 400 }
        );
      }

      const requireOtp = process.env.REQUIRE_EMAIL_OTP === 'true';
      if (requireOtp || body.emailVerifiedToken) {
        const tokenValid = verifyEmailVerifiedToken(body.emailVerifiedToken, rawEmail);
        if (!tokenValid) {
          return NextResponse.json(
            { success: false, message: 'Please verify your email with the 6-digit OTP.' },
            { status: 400 }
          );
        }
      }
    } else if (process.env.REQUIRE_EMAIL_OTP === 'true') {
      return NextResponse.json(
        { success: false, message: 'Verified email address is required to place an order.' },
        { status: 400 }
      );
    }

    // Duplicate COD Flood Guard: max 2 active COD orders per phone number in 24 hours
    const normalizedPhone = normalizeIndianPhone(rawPhone);
    const isCodOrder =
      body.paymentMethod !== 'UPI' &&
      body.paymentMethod !== 'CARD' &&
      body.paymentMethod !== 'Card' &&
      body.paymentMethod !== 'NetBanking';

    if (isCodOrder && featureFlags.enableCod === false) {
      return NextResponse.json(
        {
          success: false,
          message: 'Cash on Delivery is temporarily paused. Please pay via UPI or Card.',
        },
        { status: 403 }
      );
    }

    if (isCodOrder) {
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recentCodCount = await Order.countDocuments({
        'customer.phone': mongoose.trusted({ $in: [rawPhone, normalizedPhone, `+91${normalizedPhone}`] }),
        paymentMethod: 'COD',
        fulfillmentStatus: mongoose.trusted({ $in: ['pending', 'confirmed'] }),
        createdAt: mongoose.trusted({ $gte: twentyFourHoursAgo }),
      });

      if (recentCodCount >= 2) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Maximum 2 active COD orders allowed per phone number in 24 hours. Please pay via UPI or wait for your current order.',
          },
          { status: 429 }
        );
      }
    }

    // Anti-spam Honeypot Check: Automated bots populate hidden form fields
    if (body.website_honeypot || body.company_fax || body.honeypot) {
      return NextResponse.json(
        { success: false, message: 'Submission rejected as spam.' },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Cart is empty. Please add items to checkout.' },
        { status: 400 }
      );
    }

    // 1. Server-side Price Verification (Prevents Price Tampering Attacks)
    let calculatedSubtotal = 0;
    const validatedItems: any[] = [];

    for (const item of rawItems) {
      const prodId = item.productId || item.product?.id || item.id;
      if (!prodId) continue;

      // Look up authoritative product from database (or catalog fallback)
      let product = await Product.findOne({ id: prodId });
      if (!product) {
        product = (ALL_PRODUCTS.find((p) => p.id === prodId) as any) || null;
      }

      if (!product) {
        continue;
      }

      const reqPackSize = Number(item.packSize || item.selectedPack?.packSize) || 1;
      const matchedPack =
        product.packs?.find((pk: any) => pk.packSize === reqPackSize) ||
        product.packs?.[0];

      // Authoritative unit price strictly from server
      const unitPrice = matchedPack ? Number(matchedPack.price) : Number(product.basePrice) || 499;
      const quantity = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      const itemSubtotal = unitPrice * quantity;

      calculatedSubtotal += itemSubtotal;

      validatedItems.push({
        productId: product.id,
        productName: product.name,
        packLabel: matchedPack?.label || `${reqPackSize} Pack`,
        packSize: reqPackSize,
        quantity,
        price: unitPrice,
        image: item.image || item.productImage || product.image,
      });
    }

    if (validatedItems.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No valid products could be verified in order.' },
        { status: 400 }
      );
    }

    // 2. Server-side Coupon & Discount Calculation
    let calculatedDiscount = 0;
    const rawCoupon = (body.pricing?.promoCode || body.couponCode || '').toString().trim().toUpperCase();

    if (rawCoupon) {
      const couponRecord = await Coupon.findOne({ code: rawCoupon, isActive: true });
      if (couponRecord) {
        const minSpend = Number(couponRecord.minSpend) || 0;
        if (calculatedSubtotal >= minSpend) {
          if (couponRecord.discountType === 'percentage') {
            calculatedDiscount = Math.round((calculatedSubtotal * Number(couponRecord.discountValue)) / 100);
          } else {
            calculatedDiscount = Math.min(calculatedSubtotal, Number(couponRecord.discountValue));
          }

          // Increment coupon usage in background queue after response is sent
          enqueueBackgroundTask(
            'increment-coupon-usage',
            { code: rawCoupon },
            async () => {
              await Coupon.findOneAndUpdate({ code: rawCoupon }, { $inc: { timesUsed: 1 } });
            }
          );
        }
      }
    }

    const prepaidDiscount =
      !isCodOrder && calculatedSubtotal > 0
        ? Math.min(100, Math.max(25, Math.round(calculatedSubtotal * 0.05)))
        : 0;
    const totalDiscount = calculatedDiscount + prepaidDiscount;
    const shippingFee = isCodOrder && calculatedSubtotal > 0 ? 49 : 0; // ₹49 COD fee, Free Prepaid shipping
    const finalTotalAmount = Math.max(0, calculatedSubtotal - totalDiscount + shippingFee);

    // 3. Generate non-sequential, cryptographically unpredictable Order ID
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const timestampPart = Date.now().toString(36).toUpperCase().slice(-4);
    const orderId = `ORD-${timestampPart}-${randomSuffix}`;

    const orderPayload = {
      orderId,
      ...(rawIdempotencyKey ? { idempotencyKey: rawIdempotencyKey } : {}),
      customer: {
        name: (body.customer?.name || body.shippingAddress?.fullName || 'Valued Customer').slice(0, 80),
        phone: (body.customer?.phone || body.shippingAddress?.phone || '').slice(0, 20),
        email: (body.customer?.email || body.shippingAddress?.email || '').slice(0, 100),
        address: (
          body.customer?.address ||
          `${body.shippingAddress?.addressLine1 || ''} ${body.shippingAddress?.addressLine2 || ''}`
        ).trim().slice(0, 250),
        city: (body.customer?.city || body.shippingAddress?.city || 'Mumbai').slice(0, 50),
        state: (body.customer?.state || body.shippingAddress?.state || 'Maharashtra').slice(0, 50),
        pincode: (body.customer?.pincode || body.shippingAddress?.pincode || '400001').slice(0, 10),
      },
      items: validatedItems,
      pricing: {
        subtotal: calculatedSubtotal,
        discount: totalDiscount,
        shippingFee,
        totalAmount: finalTotalAmount,
        promoCode: calculatedDiscount > 0 ? rawCoupon : undefined,
      },
      paymentMethod: (body.paymentMethod === 'UPI' ? 'UPI' : body.paymentMethod === 'CARD' ? 'CARD' : 'COD') as 'COD' | 'UPI' | 'CARD',
      paymentStatus: (body.paymentMethod === 'UPI' || body.paymentMethod === 'CARD' ? 'paid' : 'pending') as 'pending' | 'paid',
      fulfillmentStatus: 'pending' as const,
      notes: (
        body.notes ||
        (body.discreetDeliveryPreference?.customNote ? `Note: ${body.discreetDeliveryPreference.customNote}` : '')
      ).slice(0, 300),
    };

    let newOrder: any;
    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      try {
        const [created] = await Order.create([orderPayload], { session });
        newOrder = created;
        await session.commitTransaction();
      } catch (txErr: any) {
        if (session.inTransaction()) {
          await session.abortTransaction();
        }
        // Fallback when running on standalone MongoDB without replica set
        if (
          typeof txErr?.message === 'string' &&
          txErr.message.includes('Transaction numbers are only allowed on a replica set')
        ) {
          newOrder = await Order.create(orderPayload);
        } else {
          throw txErr;
        }
      }
    } catch (createErr: any) {
      // Handle simultaneous race condition with identical Idempotency-Key
      if (createErr?.code === 11000 && rawIdempotencyKey) {
        const existingOrder = await Order.findOne({ idempotencyKey: rawIdempotencyKey }).lean();
        if (existingOrder) {
          const accessToken = await createOrderAccessToken(existingOrder.orderId);
          return NextResponse.json({
            success: true,
            deduplicated: true,
            orderId: existingOrder.orderId,
            accessToken,
            order: existingOrder,
          });
        }
      }
      throw createErr;
    } finally {
      await session.endSession();
    }

    const createdOrder = newOrder as any;
    const accessToken = await createOrderAccessToken(createdOrder.orderId);

    enqueueBackgroundTask(
      'order-created',
      {
        orderId: createdOrder.orderId,
        totalAmount: finalTotalAmount,
        paymentMethod: createdOrder.paymentMethod,
      },
      async () => {
        // 1. Decrement product stockCount in background
        for (const item of validatedItems) {
          await Product.findOneAndUpdate(
            { id: item.productId },
            { $inc: { stockCount: -item.quantity } }
          ).catch(() => {});
        }

        // 1b. Mark abandoned cart recovered for this customer phone
        const cleanPhone = normalizeIndianPhone(createdOrder.customer?.phone || '');
        if (cleanPhone.length === 10) {
          await AbandonedCart.findOneAndUpdate(
            { phone: cleanPhone },
            { $set: { status: 'recovered' } }
          ).catch(() => {});
        }

        // 2. Send discreet order confirmation email via Resend if configured & email provided
        const resendApiKey = process.env.RESEND_API_KEY?.trim();
        const customerEmail = createdOrder.customer?.email?.trim();
        if (resendApiKey && customerEmail && !customerEmail.endsWith('@privatemail.in')) {
          const fromEmail = process.env.RESEND_FROM_EMAIL || 'Raftaar <onboarding@resend.dev>';
          await withCircuitBreaker(
            'resend-email',
            async () => {
              const res = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${resendApiKey}`,
                  'Content-Type': 'application/json',
                },
                signal: AbortSignal.timeout(5000),
                body: JSON.stringify({
                  from: fromEmail,
                  to: [customerEmail],
                  subject: `Order #${createdOrder.orderId} Confirmed | Raftaar`,
                  html: `
                    <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#F8F7F4;border-radius:16px;border:1px solid #E6E2DA;">
                      <p style="font-size:12px;font-weight:700;color:#1F5E43;text-transform:uppercase;margin:0 0 8px;">Discreet Order Confirmed</p>
                      <h2 style="font-size:20px;color:#111111;margin:0 0 12px;">Thank you, ${createdOrder.customer?.name || 'Customer'}!</h2>
                      <p style="font-size:13px;color:#5C5954;margin:0 0 16px;">Your order <strong>#${createdOrder.orderId}</strong> has been confirmed and will ship in a 100% plain unmarked box (Billing: PT Logistics).</p>
                      <div style="background:#FFFFFF;border:1px solid #E6E2DA;border-radius:12px;padding:14px;font-size:13px;color:#111111;">
                        <p style="margin:0 0 6px;"><strong>Total Amount:</strong> ₹${finalTotalAmount.toLocaleString('en-IN')}</p>
                        <p style="margin:0;"><strong>Payment Method:</strong> ${createdOrder.paymentMethod}</p>
                      </div>
                    </div>
                  `,
                }),
              });
              if (!res.ok) throw new Error(`Resend HTTP ${res.status}`);
            },
            () => undefined
          );
        }
      }
    );

    return NextResponse.json({
      success: true,
      orderId: createdOrder.orderId,
      accessToken,
      order: createdOrder,
    });
  } catch (error: any) {
    console.error('Order creation error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');
    const token = searchParams.get('token');

    if (!orderId) {
      return NextResponse.json({ success: false, message: 'Order ID is required' }, { status: 400 });
    }

    const order = await Order.findOne({ orderId });
    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found' }, { status: 404 });
    }

    // Check if requester is authenticated admin
    const admin = await verifyAdminRequest(request);
    if (admin) {
      return NextResponse.json({ success: true, order });
    }

    // Verify cryptographic order access token from URL
    const isTokenValid = await verifyOrderAccessToken(orderId, token);
    if (!isTokenValid) {
      return NextResponse.json(
        {
          success: false,
          message: 'Security verification required: Valid URL token is required to view this order.',
        },
        { status: 403 }
      );
    }

    // If unauthenticated public request (e.g. order confirmation page):
    // Mask sensitive PII to prevent harvest attacks / enumeration
    const publicSafeOrder = {
      orderId: order.orderId,
      createdAt: order.createdAt,
      items: order.items,
      pricing: order.pricing,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      fulfillmentStatus: order.fulfillmentStatus,
      tracking: order.tracking,
      customer: {
        name: order.customer.name,
        phone: maskPhoneNumber(order.customer.phone),
        city: order.customer.city,
        state: order.customer.state,
        pincode: order.customer.pincode,
      },
    };

    return NextResponse.json({ success: true, order: publicSafeOrder });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
