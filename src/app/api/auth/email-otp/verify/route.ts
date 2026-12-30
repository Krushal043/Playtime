import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/backend/lib/auth';
import { getClientIp, hasNoSqlInjection, isPayloadTooLarge } from '@/backend/lib/security';
import { createEmailVerifiedToken, verifyOtpToken } from '@/backend/lib/emailOtp';

export async function POST(request: Request) {
  try {
    if (isPayloadTooLarge(request, 8192)) {
      return NextResponse.json({ success: false, message: 'Payload too large.' }, { status: 413 });
    }

    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'email-otp-verify', 8, 300);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, message: 'Too many OTP attempts. Please request a new code.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    if (hasNoSqlInjection(body)) {
      return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });
    }

    const email = String(body.email || '').trim().toLowerCase();
    const otp = String(body.otp || '').trim();
    const otpToken = String(body.otpToken || '').trim();

    const check = verifyOtpToken(otpToken, email, otp);
    if (!check.valid) {
      return NextResponse.json(
        { success: false, message: check.reason || 'Invalid OTP.' },
        { status: 400 }
      );
    }

    const emailVerifiedToken = createEmailVerifiedToken(email, 1800);
    return NextResponse.json({
      success: true,
      emailVerifiedToken,
      message: 'Email verified successfully.',
    });
  } catch (error) {
    console.error('Email OTP verify error:', error);
    return NextResponse.json({ success: false, message: 'Verification failed.' }, { status: 500 });
  }
}
