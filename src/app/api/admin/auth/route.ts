import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createAdminToken, verifyAdminToken, checkRateLimit } from '@/lib/auth';
import {
  getClientIp,
  hasNoSqlInjection,
  isPayloadTooLarge,
  timingSafeEqualStr,
  verifyPassword,
  verifyTurnstileToken,
} from '@/lib/security';
import { createOtpToken, generateNumericOtp, verifyOtpToken } from '@/lib/emailOtp';
import { withCircuitBreaker } from '@/lib/circuitBreaker';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@raftaar.in';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH?.trim();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

export async function POST(request: Request) {
  try {
    if (isPayloadTooLarge(request, 16384)) {
      return NextResponse.json(
        { success: false, message: 'Request payload too large.' },
        { status: 413 }
      );
    }

    // Extract client IP for brute force defense
    const ip = getClientIp(request);

    // Rate limiting in production: allow max 5 attempts per 15 minutes
    const isProd = process.env.NODE_ENV === 'production';
    const rateCheck = isProd
      ? checkRateLimit(ip, 'admin-login', 5, 900)
      : { allowed: true, remaining: 5 };

    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: 'Too many failed login attempts. Please try again in 15 minutes.',
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    if (hasNoSqlInjection(body)) {
      return NextResponse.json(
        { success: false, message: 'Invalid request payload.' },
        { status: 400 }
      );
    }

    // If ADMIN_ACCESS_KEY is configured, require valid gate cookie before login
    const accessKey = process.env.ADMIN_ACCESS_KEY?.trim();
    if (accessKey) {
      const cookieStore = await cookies();
      const gateCookie = cookieStore.get('raftaar_admin_gate')?.value;
      if (!gateCookie || !timingSafeEqualStr(gateCookie, accessKey)) {
        return NextResponse.json(
          { success: false, message: 'Unauthorized admin gateway.' },
          { status: 403 }
        );
      }
    }

    const { email, password, turnstileToken, step, otp, otpToken } = body;

    // Step 2: Verify 6-digit 2FA OTP
    if (step === 'verify-2fa') {
      const normalizedEmail = String(email || '').toLowerCase().trim();
      if (
        !timingSafeEqualStr(normalizedEmail, ADMIN_EMAIL.toLowerCase().trim()) ||
        !otp ||
        !otpToken
      ) {
        return NextResponse.json(
          { success: false, message: '2FA OTP and session token are required.' },
          { status: 400 }
        );
      }

      const otpResult = verifyOtpToken(String(otpToken), ADMIN_EMAIL, String(otp));
      if (!otpResult.valid) {
        return NextResponse.json(
          { success: false, message: otpResult.reason || 'Invalid 2FA code.' },
          { status: 401 }
        );
      }

      const sessionToken = await createAdminToken({
        email: ADMIN_EMAIL,
        role: 'Super Admin',
        maxAgeSeconds: 60 * 60 * 24 * 7,
      });

      const isHttps =
        request.headers.get('x-forwarded-proto') === 'https' ||
        request.url.startsWith('https://');

      const cookieStore = await cookies();
      cookieStore.set('playtime_admin_session', sessionToken, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });

      return NextResponse.json({
        success: true,
        user: { email: ADMIN_EMAIL, role: 'Super Admin', name: 'Raftaar Admin' },
      });
    }

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const captchaCheck = await verifyTurnstileToken(turnstileToken, ip);
    if (!captchaCheck.ok) {
      return NextResponse.json(
        { success: false, message: captchaCheck.error || 'Security check failed.' },
        { status: 400 }
      );
    }

    // Constant-time credential verification (prefers salted scrypt ADMIN_PASSWORD_HASH)
    const isEmailValid = timingSafeEqualStr(
      String(email).toLowerCase().trim(),
      ADMIN_EMAIL.toLowerCase().trim()
    );
    const isPasswordValid = ADMIN_PASSWORD_HASH
      ? verifyPassword(String(password), ADMIN_PASSWORD_HASH)
      : Boolean(ADMIN_PASSWORD) && timingSafeEqualStr(String(password), ADMIN_PASSWORD);

    if (isEmailValid && isPasswordValid) {
      // If 2FA is enabled, send 6-digit OTP to ADMIN_EMAIL before issuing session cookie
      if (process.env.ADMIN_2FA_ENABLED === 'true') {
        const twoFaOtp = generateNumericOtp();
        const signedOtpToken = createOtpToken(ADMIN_EMAIL, twoFaOtp, 300);
        const resendApiKey = process.env.RESEND_API_KEY?.trim();
        const fromEmail = process.env.RESEND_FROM_EMAIL || 'Raftaar <onboarding@resend.dev>';

        let emailSent = false;
        if (resendApiKey) {
          emailSent = await withCircuitBreaker(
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
                  to: [ADMIN_EMAIL],
                  subject: `${twoFaOtp} is your Raftaar Admin 2FA code`,
                  html: `
                    <div style="font-family:sans-serif;max-width:460px;margin:0 auto;padding:24px;background:#F8F7F4;border-radius:16px;border:1px solid #E6E2DA;">
                      <p style="font-size:12px;font-weight:700;color:#C81E25;text-transform:uppercase;margin:0 0 8px;">Admin 2FA Verification</p>
                      <h2 style="font-size:20px;color:#111111;margin:0 0 12px;">Your 6-digit Admin Code</h2>
                      <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#111111;background:#FFFFFF;border:1px solid #E6E2DA;padding:14px 20px;border-radius:12px;text-align:center;margin:16px 0;">
                        ${twoFaOtp}
                      </div>
                      <p style="font-size:12px;color:#5C5954;margin:0;">Valid for 5 minutes. Do not share this code.</p>
                    </div>
                  `,
                }),
              });
              if (!res.ok) throw new Error(`Resend HTTP ${res.status}`);
              return true;
            },
            () => false
          );
        }

        if (!emailSent && process.env.NODE_ENV === 'production') {
          return NextResponse.json(
            { success: false, message: 'Unable to send 2FA code right now. Please try again.' },
            { status: 503 }
          );
        }

        return NextResponse.json({
          success: true,
          requires2fa: true,
          otpToken: signedOtpToken,
          message: emailSent
            ? `6-digit 2FA code sent to ${ADMIN_EMAIL}`
            : '2FA code generated (check server console in dev mode).',
          ...(!emailSent && process.env.NODE_ENV !== 'production' ? { devOtp: twoFaOtp } : {}),
        });
      }

      // Generate cryptographically signed HMAC-SHA256 session token
      const sessionToken = await createAdminToken({
        email: ADMIN_EMAIL,
        role: 'Super Admin',
        maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
      });

      const isHttps =
        request.headers.get('x-forwarded-proto') === 'https' ||
        request.url.startsWith('https://');

      const cookieStore = await cookies();
      cookieStore.set('playtime_admin_session', sessionToken, {
        httpOnly: true,
        secure: isHttps,
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });

      return NextResponse.json({
        success: true,
        user: { email: ADMIN_EMAIL, role: 'Super Admin', name: 'Raftaar Admin' },
      });
    }

    return NextResponse.json(
      {
        success: false,
        message: `Invalid admin email or password. (${rateCheck.remaining} attempts remaining)`,
      },
      { status: 401 }
    );
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('playtime_admin_session');

    if (!sessionCookie?.value) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const payload = await verifyAdminToken(sessionCookie.value);
    if (payload) {
      return NextResponse.json({
        authenticated: true,
        user: { email: payload.email, role: payload.role, name: 'Raftaar Admin' },
      });
    }

    return NextResponse.json({ authenticated: false }, { status: 401 });
  } catch {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete('playtime_admin_session');
  return NextResponse.json({ success: true, message: 'Logged out successfully' });
}
