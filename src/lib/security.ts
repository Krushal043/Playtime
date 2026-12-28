import crypto from 'crypto';
import dns from 'dns/promises';

/**
 * Safely extract the client IP address from reverse-proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || '127.0.0.1';
}

/**
 * Constant-time string comparison to prevent timing side-channel attacks
 * on passwords, session signatures, and API tokens.
 */
export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against self to keep constant-ish timing before returning false
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Detects MongoDB operator injection keys (starting with `$` or containing `.`)
 * anywhere inside a parsed JSON payload.
 */
export function hasNoSqlInjection(value: unknown, depth = 0): boolean {
  if (depth > 8 || value === null || typeof value !== 'object') return false;

  if (Array.isArray(value)) {
    return value.some((item) => hasNoSqlInjection(item, depth + 1));
  }

  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (key.startsWith('$') || key.includes('.')) {
      return true;
    }
    if (hasNoSqlInjection(val, depth + 1)) {
      return true;
    }
  }
  return false;
}

/**
 * Normalizes an Indian mobile number to 10 digits (stripping +91 / leading 0).
 */
export function normalizeIndianPhone(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function isValidIndianPhone(phone: string): boolean {
  const normalized = normalizeIndianPhone(phone);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function isValidIndianPincode(pincode: string): boolean {
  return /^[1-9]\d{5}$/.test((pincode || '').trim());
}

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  'guerrillamail.com',
  'guerrillamailblock.com',
  '10minutemail.com',
  'yopmail.com',
  'trashmail.com',
  'throwawaymail.com',
  'fakeinbox.com',
  'getnada.com',
  'sharklasers.com',
  'dispostable.com',
  'maildrop.cc',
  'mohmal.com',
  'emailondeck.com',
  'mintemail.com',
  'mytemp.email',
  'burnermail.io',
]);

/**
 * Validates email syntax, blocks disposable/temp domains, and checks DNS MX records
 * so non-existent fake domains (e.g. test@nonexistent1234.com) are rejected.
 */
export async function verifyEmailAddress(
  email: string
): Promise<{ valid: boolean; reason?: string }> {
  const clean = (email || '').trim().toLowerCase();
  if (!clean) return { valid: true }; // optional email

  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
  if (!emailRegex.test(clean) || clean.length > 120) {
    return { valid: false, reason: 'Please enter a valid email address.' };
  }

  const domain = clean.split('@')[1];
  if (!domain || DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return {
      valid: false,
      reason: 'Disposable or temporary email addresses are not allowed.',
    };
  }

  // Verify domain has active MX records (with 2s timeout so DNS hiccups don't block real users)
  try {
    const mxRecords = await Promise.race([
      dns.resolveMx(domain),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
    ]);
    if (Array.isArray(mxRecords) && mxRecords.length === 0) {
      return {
        valid: false,
        reason: 'Email domain cannot receive emails. Please check for typos.',
      };
    }
  } catch (err: any) {
    if (err?.code === 'ENOTFOUND' || err?.code === 'ENODATA') {
      return {
        valid: false,
        reason: 'Email domain does not exist. Please enter a valid email.',
      };
    }
    // On transient DNS timeout, fail open rather than blocking legitimate buyers
  }

  return { valid: true };
}

/**
 * Rejects oversized JSON payloads before parsing to prevent memory/CPU exhaustion.
 */
export function isPayloadTooLarge(request: Request, maxBytes = 65536): boolean {
  const contentLength = request.headers.get('content-length');
  if (!contentLength) return false;
  const bytes = Number(contentLength);
  return Number.isFinite(bytes) && bytes > maxBytes;
}

/**
 * Verifies a Cloudflare Turnstile CAPTCHA token when TURNSTILE_SECRET_KEY is configured.
 * If TURNSTILE_SECRET_KEY is not set in env, verification is skipped gracefully
 * so local/dev environments work until keys are added.
 */
export async function verifyTurnstileToken(
  token: string | undefined | null,
  ip?: string
): Promise<{ ok: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: true };
  }

  if (!token || typeof token !== 'string') {
    return { ok: false, error: 'Please complete the security verification check.' };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secret);
    formData.append('response', token);
    if (ip && ip !== '127.0.0.1') {
      formData.append('remoteip', ip);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    });
    const data = await res.json();

    if (!data?.success) {
      return { ok: false, error: 'Security verification failed. Please retry.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to verify security check. Please try again.' };
  }
}
