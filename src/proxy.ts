import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAdminToken } from '@/backend/lib/auth';

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || '127.0.0.1';
}

function isIpAllowed(ip: string): boolean {
  const raw = process.env.ADMIN_ALLOWED_IPS?.trim();
  if (!raw) return true;
  const allowed = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (allowed.length === 0) return true;
  return allowed.includes(ip);
}

function isSameOriginCsrfSafe(request: NextRequest): boolean {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  // Webhooks are authenticated via cryptographic HMAC signatures, not browser origins
  if (request.nextUrl.pathname.startsWith('/api/webhooks/')) {
    return true;
  }

  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!host) return true;

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  return true;
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const clientIp = extractClientIp(request);

  // 0. CSRF Origin / Referer Protection on state-changing API routes
  if (pathname.startsWith('/api/') && !isSameOriginCsrfSafe(request)) {
    return NextResponse.json(
      { success: false, message: 'Forbidden: Cross-site request blocked (CSRF).' },
      { status: 403 }
    );
  }

  // 1. Optional IP Allowlist for all /admin and /api/admin routes
  if ((pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) && !isIpAllowed(clientIp)) {
    if (pathname.startsWith('/api/admin')) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: IP not authorized.' },
        { status: 403 }
      );
    }
    return NextResponse.rewrite(new URL('/not-found', request.url));
  }

  // 2. Protect /admin UI route with Stealth Access Key (when ADMIN_ACCESS_KEY is set)
  if (pathname.startsWith('/admin')) {
    const token = request.cookies.get('playtime_admin_session')?.value;
    const session = await verifyAdminToken(token);
    const accessKey = process.env.ADMIN_ACCESS_KEY?.trim();

    if (accessKey && !session) {
      const providedKey = searchParams.get('key') || '';
      const gateCookie = request.cookies.get('raftaar_admin_gate')?.value;

      if (providedKey === accessKey) {
        const res = NextResponse.next();
        res.cookies.set('raftaar_admin_gate', accessKey, {
          httpOnly: true,
          sameSite: 'strict',
          secure: request.nextUrl.protocol === 'https:',
          maxAge: 60 * 15, // 15 minutes to complete login
          path: '/',
        });
        res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        return res;
      }

      if (gateCookie !== accessKey) {
        // Hide /admin completely from customers & bots
        return NextResponse.rewrite(new URL('/not-found', request.url));
      }
    }

    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return res;
  }

  // 3. Protect /api/admin/* endpoints
  if (pathname.startsWith('/api/admin')) {
    if (pathname === '/api/admin/auth') {
      return NextResponse.next();
    }

    const token = request.cookies.get('playtime_admin_session')?.value;
    const session = await verifyAdminToken(token);

    if (!session || session.role !== 'Super Admin') {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized: Valid admin authentication session required.',
        },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
