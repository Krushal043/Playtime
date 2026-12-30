import { after } from 'next/server';
import { withCircuitBreaker } from '@/backend/lib/circuitBreaker';
import { connectToDatabase } from '@/backend/lib/mongodb';
import DeadLetterJob from '@/backend/models/DeadLetterJob';

interface QueueJobPayload {
  job: string;
  data: Record<string, unknown>;
  enqueuedAt: string;
}

/**
 * Optionally pushes a job record to Upstash Redis (`LPUSH raftaar:job_queue`)
 * when UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are configured.
 */
async function pushToUpstashQueue(listName: string, payload: Record<string, unknown>): Promise<void> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return;

  await withCircuitBreaker(
    'upstash-redis',
    async () => {
      const res = await fetch(`${url}/lpush/${listName}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([JSON.stringify(payload)]),
        signal: AbortSignal.timeout(2500),
      });
      if (!res.ok) {
        throw new Error(`Upstash HTTP ${res.status}`);
      }
    },
    () => {
      // Skip Redis push gracefully when Upstash is unavailable
    }
  );
}

async function sendToDeadLetterQueue(job: string, data: Record<string, unknown>, err: unknown) {
  const errorMsg = err instanceof Error ? err.message : String(err || 'Unknown job error');
  console.error(`[Queue -> DLQ] Job "${job}" failed:`, errorMsg);

  try {
    await connectToDatabase();
    await DeadLetterJob.create({
      job,
      data,
      error: errorMsg.slice(0, 1000),
      attempts: 1,
      status: 'failed',
    });
  } catch (dlqErr) {
    console.error('[Queue -> DLQ] Failed to persist DeadLetterJob:', dlqErr);
  }

  await pushToUpstashQueue('raftaar:dead_letter_queue', {
    job,
    data,
    error: errorMsg,
    failedAt: new Date().toISOString(),
  });
}

/**
 * Schedules heavy / non-blocking work to run AFTER the HTTP response is sent
 * to the user. Any failed job is persisted to the Dead-Letter Queue (DLQ).
 */
export function enqueueBackgroundTask(
  job: string,
  data: Record<string, unknown>,
  taskFn: () => Promise<void>
): void {
  const payload: QueueJobPayload = {
    job,
    data,
    enqueuedAt: new Date().toISOString(),
  };

  after(async () => {
    const [taskResult] = await Promise.allSettled([
      taskFn(),
      pushToUpstashQueue('raftaar:job_queue', payload as unknown as Record<string, unknown>),
    ]);

    if (taskResult.status === 'rejected') {
      await sendToDeadLetterQueue(job, data, taskResult.reason);
    }
  });
}
