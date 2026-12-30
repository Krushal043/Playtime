import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/backend/lib/auth';
import {
  getClientIp,
  hasNoSqlInjection,
  isPayloadTooLarge,
  verifyEmailAddress,
  claimRequestLock,
} from '@/backend/lib/security';
import { createOtpToken, generateNumericOtp } from '@/backend/lib/emailOtp';
import { withCircuitBreaker } from '@/backend/lib/circuitBreaker';

export async function POST(request: Request) {
  try {
    if (isPayloadTooLarge(request, 8192)) {
      return NextResponse.json({ success: false, message: 'Payload too large.' }, { status: 413 });
    }

    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(ip, 'email-otp-send', 4, 300);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, message: 'Too many OTP requests. Please wait 5 minutes.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    if (hasNoSqlInjection(body)) {
      return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });
    }

    const email = String(body.email || '').trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Please enter your email address.' },
        { status: 400 }
      );
    }

    const emailCheck = await verifyEmailAddress(email);
    if (!emailCheck.valid) {
      return NextResponse.json(
        { success: false, message: emailCheck.reason || 'Invalid email address.' },
        { status: 400 }
      );
    }

    if (!claimRequestLock(`otp:${email}`, 10000)) {
      return NextResponse.json(
        { success: false, message: 'OTP already sent. Please wait 10 seconds before retrying.' },
        { status: 429 }
      );
    }

    const otp = generateNumericOtp();
    const otpToken = createOtpToken(email, otp, 600);
    const resendApiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'Raftaar <onboarding@resend.dev>';

    if (resendApiKey) {
      const emailSent = await withCircuitBreaker(
        'resend-email',
        async () => {
          const emailRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            signal: AbortSignal.timeout(5000),
            body: JSON.stringify({
              from: fromEmail,
              to: [email],
              subject: `${otp} is your Raftaar verification code`,
              html: `
                <div style="font-family:sans-serif;max-width:460px;margin:0 auto;padding:24px;background:#F8F7F4;border-radius:16px;border:1px solid #E6E2DA;">
                  <p style="font-size:12px;font-weight:700;color:#C81E25;letter-spacing:0.12em;text-transform:uppercase;margin:0 0 8px;">Raftaar Verification</p>
                  <h2 style="font-size:20px;color:#111111;margin:0 0 12px;">Your 6-digit OTP Code</h2>
                  <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#111111;background:#FFFFFF;border:1px solid #E6E2DA;padding:14px 20px;border-radius:12px;text-align:center;margin:16px 0;">
                    ${otp}
                  </div>
                  <p style="font-size:12px;color:#5C5954;margin:0;">Valid for 10 minutes. Do not share this code with anyone.</p>
                </div>
              `,
            }),
          });

          if (!emailRes.ok) {
            const errText = await emailRes.text();
            throw new Error(`Resend HTTP ${emailRes.status}: ${errText}`);
          }
          return true;
        },
        () => false
      );

      if (!emailSent) {
        return NextResponse.json(
          { success: false, message: 'Email service temporarily busy. Please try again in 30 seconds.' },
          { status: 503 }
        );
      }

      return NextResponse.json({
        success: true,
        otpToken,
        message: 'OTP sent to your email address.',
      });
    }

    // Local / unconfigured fallback so developer can test immediately
    console.info(`[DEV EMAIL OTP] ${email} -> ${otp}`);
    return NextResponse.json({
      success: true,
      otpToken,
      message: 'OTP generated (check server console in dev mode).',
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
    });
  } catch (error) {
    console.error('Email OTP send error:', error);
    return NextResponse.json({ success: false, message: 'Failed to send OTP.' }, { status: 500 });
  }
}
