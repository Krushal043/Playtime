import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createAdminToken, verifyAdminToken, checkRateLimit } from '@/lib/auth';
import {
  getClientIp,
  hasNoSqlInjection,
  isPayloadTooLarge,
  timingSafeEqualStr,
  verifyTurnstileToken,
} from '@/lib/security';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@playtime.in';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'PlaytimeAdmin#2026!';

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

    const { email, password, turnstileToken } = body;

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

    // Constant-time credential verification
    const isEmailValid = timingSafeEqualStr(
      String(email).toLowerCase().trim(),
      ADMIN_EMAIL.toLowerCase().trim()
    );
    const isPasswordValid = timingSafeEqualStr(String(password), ADMIN_PASSWORD);

    if (isEmailValid && isPasswordValid) {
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
