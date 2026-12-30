import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createAdminToken, verifyAdminToken, checkRateLimit } from '@/backend/lib/auth';
import {
  getClientIp,
  hashPassword,
  hasNoSqlInjection,
  isPayloadTooLarge,
  timingSafeEqualStr,
  verifyPassword,
  verifyTurnstileToken,
} from '@/backend/lib/security';
import { createOtpToken, generateNumericOtp, verifyOtpToken } from '@/backend/lib/emailOtp';
import { withCircuitBreaker } from '@/backend/lib/circuitBreaker';
import { connectToDatabase } from '@/backend/lib/mongodb';
import AdminConfig from '@/backend/models/AdminConfig';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@raftaar.in';

async function sendAdminOtpEmail(
  toEmail: string,
  otp: string,
  mode: '2fa' | 'reset'
): Promise<boolean> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (!resendApiKey) return false;

  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Raftaar <onboarding@resend.dev>';
  const isReset = mode === 'reset';
  const subject = isReset
    ? `${otp} is your Raftaar Admin Password Reset code`
    : `${otp} is your Raftaar Admin 2FA code`;
  const heading = isReset ? 'Password Reset Verification' : 'Admin 2FA Verification';
  const title = isReset ? 'Reset Your Admin Password' : 'Your 6-digit Admin Code';
  const validity = isReset ? 'Valid for 10 minutes.' : 'Valid for 5 minutes.';

  return withCircuitBreaker(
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
          to: [toEmail],
          subject,
          html: `
            <div style="font-family:sans-serif;max-width:460px;margin:0 auto;padding:24px;background:#F8F7F4;border-radius:16px;border:1px solid #E6E2DA;">
              <p style="font-size:12px;font-weight:700;color:#C81E25;text-transform:uppercase;margin:0 0 8px;">${heading}</p>
              <h2 style="font-size:20px;color:#111111;margin:0 0 12px;">${title}</h2>
              <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#111111;background:#FFFFFF;border:1px solid #E6E2DA;padding:14px 20px;border-radius:12px;text-align:center;margin:16px 0;">
                ${otp}
              </div>
              <p style="font-size:12px;color:#5C5954;margin:0;">${validity} Do not share this code.</p>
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

async function persistAdminPasswordHash(newHash: string): Promise<void> {
  process.env.ADMIN_PASSWORD_HASH = newHash;

  // Update local .env if writable
  let envUpdated = false;
  try {
    const envPath = path.join(process.cwd(), '.env');
    const content = await fs.readFile(envPath, 'utf8');
    const updated = /^ADMIN_PASSWORD_HASH=.*$/m.test(content)
      ? content.replace(/^ADMIN_PASSWORD_HASH=.*$/m, `ADMIN_PASSWORD_HASH=${newHash}`)
      : `${content.trimEnd()}\nADMIN_PASSWORD_HASH=${newHash}\n`;
    await fs.writeFile(envPath, updated, 'utf8');
    envUpdated = true;
  } catch {
    // Read-only filesystem (e.g. serverless); fall back to MongoDB AdminConfig
  }

  if (!envUpdated) {
    await connectToDatabase();
    await AdminConfig.findOneAndUpdate(
      { key: 'admin_password_hash' },
      { value: newHash },
      { upsert: true, new: true }
    );
  }
}

async function getActiveAdminPasswordHash(): Promise<string | undefined> {
  if (process.env.VERCEL) {
    try {
      await connectToDatabase();
      const doc = await AdminConfig.findOne({ key: 'admin_password_hash' }).lean();
      if (doc?.value) return doc.value;
    } catch {
      // Fall back to env var
    }
  } else {
    try {
      const envPath = path.join(process.cwd(), '.env');
      const content = await fs.readFile(envPath, 'utf8');
      const match = content.match(/^ADMIN_PASSWORD_HASH=(.+)$/m);
      if (match?.[1]) {
        return match[1].trim().replace(/^["']|["']$/g, '');
      }
    } catch {
      // Fall back to process.env
    }
  }
  return process.env.ADMIN_PASSWORD_HASH?.trim();
}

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

    const { email, password, turnstileToken, step, otp, otpToken, newPassword } = body;

    // Step A: Forgot Password — Send 6-digit OTP to ADMIN_EMAIL
    if (step === 'forgot-password-request') {
      const captchaCheck = await verifyTurnstileToken(turnstileToken, ip);
      if (!captchaCheck.ok) {
        return NextResponse.json(
          { success: false, message: captchaCheck.error || 'Security check failed.' },
          { status: 400 }
        );
      }

      const normalizedEmail = String(email || '').toLowerCase().trim();
      if (!normalizedEmail || !timingSafeEqualStr(normalizedEmail, ADMIN_EMAIL.toLowerCase().trim())) {
        return NextResponse.json(
          { success: false, message: 'Admin email not recognized.' },
          { status: 401 }
        );
      }

      const resetOtp = generateNumericOtp();
      const signedOtpToken = createOtpToken(ADMIN_EMAIL, resetOtp, 600);
      const emailSent = await sendAdminOtpEmail(ADMIN_EMAIL, resetOtp, 'reset');

      if (!emailSent && process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { success: false, message: 'Unable to send reset code right now. Please try again.' },
          { status: 503 }
        );
      }

      return NextResponse.json({
        success: true,
        otpToken: signedOtpToken,
        message: emailSent
          ? `6-digit password reset code sent to ${ADMIN_EMAIL}`
          : 'Reset code generated (dev mode).',
        ...(!emailSent && process.env.NODE_ENV !== 'production' ? { devOtp: resetOtp } : {}),
      });
    }

    // Step B: Forgot Password — Verify OTP & update admin password hash
    if (step === 'forgot-password-reset') {
      const normalizedEmail = String(email || '').toLowerCase().trim();
      if (
        !timingSafeEqualStr(normalizedEmail, ADMIN_EMAIL.toLowerCase().trim()) ||
        !otp ||
        !otpToken ||
        !newPassword
      ) {
        return NextResponse.json(
          { success: false, message: 'Email, OTP code, and new password are required.' },
          { status: 400 }
        );
      }

      if (String(newPassword).length < 8) {
        return NextResponse.json(
          { success: false, message: 'New password must be at least 8 characters long.' },
          { status: 400 }
        );
      }

      const otpResult = verifyOtpToken(String(otpToken), ADMIN_EMAIL, String(otp));
      if (!otpResult.valid) {
        return NextResponse.json(
          { success: false, message: otpResult.reason || 'Invalid or expired reset code.' },
          { status: 401 }
        );
      }

      const newHash = hashPassword(String(newPassword));
      await persistAdminPasswordHash(newHash);

      return NextResponse.json({
        success: true,
        message: 'Admin password updated successfully. Please log in with your new password.',
      });
    }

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
    const activeHash = await getActiveAdminPasswordHash();
    const fallbackPlainPassword = process.env.ADMIN_PASSWORD || '';
    const isEmailValid = timingSafeEqualStr(
      String(email).toLowerCase().trim(),
      ADMIN_EMAIL.toLowerCase().trim()
    );
    const isPasswordValid = activeHash
      ? verifyPassword(String(password), activeHash)
      : Boolean(fallbackPlainPassword) && timingSafeEqualStr(String(password), fallbackPlainPassword);

    if (isEmailValid && isPasswordValid) {
      // If 2FA is enabled, send 6-digit OTP to ADMIN_EMAIL before issuing session cookie
      if (process.env.ADMIN_2FA_ENABLED === 'true') {
        const twoFaOtp = generateNumericOtp();
        const signedOtpToken = createOtpToken(ADMIN_EMAIL, twoFaOtp, 300);
        const emailSent = await sendAdminOtpEmail(ADMIN_EMAIL, twoFaOtp, '2fa');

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
