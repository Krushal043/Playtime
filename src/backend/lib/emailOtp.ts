import crypto from 'crypto';
import { timingSafeEqualStr } from '@/backend/lib/security';

function getOtpSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SESSION_SECRET ||
    'raftaar_otp_dev_fallback_secret_2026'
  );
}

function hmacHex(data: string): string {
  return crypto.createHmac('sha256', getOtpSecret()).update(data).digest('hex');
}

export function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function createOtpToken(email: string, otp: string, ttlSeconds = 600): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const normalized = email.trim().toLowerCase();
  const payload = Buffer.from(JSON.stringify({ email: normalized, exp })).toString('base64url');
  const sig = hmacHex(`${payload}:${otp}`);
  return `${payload}.${sig}`;
}

export function verifyOtpToken(
  token: string,
  email: string,
  otp: string
): { valid: boolean; reason?: string } {
  if (!token || !email || !otp) {
    return { valid: false, reason: 'OTP and token are required.' };
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'Invalid OTP session.' };
  }

  const [payload, receivedSig] = parts;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email: string;
      exp: number;
    };
    const normalized = email.trim().toLowerCase();
    if (parsed.email !== normalized) {
      return { valid: false, reason: 'Email does not match OTP request.' };
    }
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false, reason: 'OTP expired. Please request a new one.' };
    }

    const expectedSig = hmacHex(`${payload}:${otp.trim()}`);
    if (!timingSafeEqualStr(expectedSig, receivedSig)) {
      return { valid: false, reason: 'Incorrect OTP code.' };
    }
    return { valid: true };
  } catch {
    return { valid: false, reason: 'Invalid OTP session.' };
  }
}

export function createEmailVerifiedToken(email: string, ttlSeconds = 1800): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const normalized = email.trim().toLowerCase();
  const payload = Buffer.from(JSON.stringify({ email: normalized, verified: true, exp })).toString(
    'base64url'
  );
  const sig = hmacHex(`verified:${payload}`);
  return `${payload}.${sig}`;
}

export function verifyEmailVerifiedToken(token: string | undefined | null, email: string): boolean {
  if (!token || !email) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, receivedSig] = parts;

  try {
    const expectedSig = hmacHex(`verified:${payload}`);
    if (!timingSafeEqualStr(expectedSig, receivedSig)) return false;

    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email: string;
      verified: boolean;
      exp: number;
    };

    return (
      parsed.verified === true &&
      parsed.email === email.trim().toLowerCase() &&
      Boolean(parsed.exp) &&
      parsed.exp >= Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}
