export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

interface CircuitRecord {
  state: CircuitState;
  failures: number;
  lastFailureAt: number;
  openedAt: number;
}

const circuits = new Map<string, CircuitRecord>();

export interface CircuitBreakerOptions {
  failureThreshold?: number;
  cooldownMs?: number;
}

function getRecord(name: string): CircuitRecord {
  let rec = circuits.get(name);
  if (!rec) {
    rec = { state: 'CLOSED', failures: 0, lastFailureAt: 0, openedAt: 0 };
    circuits.set(name, rec);
  }
  return rec;
}

/**
 * Executes `fn` behind a circuit breaker.
 * If the service fails `failureThreshold` times, the circuit opens for `cooldownMs`
 * and immediately runs `fallback` (or throws) without waiting for slow timeouts.
 */
export async function withCircuitBreaker<T>(
  name: string,
  fn: () => Promise<T>,
  fallback?: () => T | Promise<T>,
  options: CircuitBreakerOptions = {}
): Promise<T> {
  const failureThreshold = options.failureThreshold ?? 3;
  const cooldownMs = options.cooldownMs ?? 30_000;
  const now = Date.now();
  const rec = getRecord(name);

  if (rec.state === 'OPEN') {
    if (now - rec.openedAt < cooldownMs) {
      if (fallback) return fallback();
      throw new Error(`Service "${name}" temporarily unavailable (circuit open).`);
    }
    // Cooldown elapsed: allow one probe request
    rec.state = 'HALF_OPEN';
  }

  try {
    const result = await fn();
    // Success: reset circuit
    rec.state = 'CLOSED';
    rec.failures = 0;
    return result;
  } catch (err) {
    rec.failures += 1;
    rec.lastFailureAt = now;

    if (rec.state === 'HALF_OPEN' || rec.failures >= failureThreshold) {
      rec.state = 'OPEN';
      rec.openedAt = now;
      console.warn(`[CircuitBreaker] "${name}" OPENED after ${rec.failures} failures.`);
    }

    if (fallback) return fallback();
    throw err;
  }
}

export function getCircuitStates(): Record<string, CircuitRecord> {
  const snapshot: Record<string, CircuitRecord> = {};
  for (const [k, v] of circuits.entries()) {
    snapshot[k] = { ...v };
  }
  return snapshot;
}
