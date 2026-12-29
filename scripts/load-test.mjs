const baseUrl = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const totalRequests = Number(process.argv[3] || 100);
const concurrency = Number(process.argv[4] || 10);

const endpoints = ['/api/products', '/api/settings', '/api/health'];

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function runLoadTest() {
  console.log(`Load testing ${baseUrl} (${totalRequests} requests, concurrency=${concurrency})...`);
  const latencies = [];
  let okCount = 0;
  let errCount = 0;
  let nextIdx = 0;
  const startedAt = performance.now();

  async function worker() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= totalRequests) break;
      const target = `${baseUrl}${endpoints[idx % endpoints.length]}`;
      const t0 = performance.now();
      try {
        const res = await fetch(target, { signal: AbortSignal.timeout(10000) });
        await res.arrayBuffer();
        latencies.push(performance.now() - t0);
        if (res.ok) okCount += 1;
        else errCount += 1;
      } catch {
        latencies.push(performance.now() - t0);
        errCount += 1;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const totalSec = Math.max(0.001, (performance.now() - startedAt) / 1000);
  latencies.sort((a, b) => a - b);

  console.log('\n--- Load Test Results ---');
  console.log(`Total Requests : ${totalRequests}`);
  console.log(`Success (2xx)  : ${okCount}`);
  console.log(`Errors         : ${errCount}`);
  console.log(`Throughput     : ${(totalRequests / totalSec).toFixed(1)} req/sec`);
  console.log(`p50 Latency    : ${percentile(latencies, 50).toFixed(1)} ms`);
  console.log(`p95 Latency    : ${percentile(latencies, 95).toFixed(1)} ms`);
  console.log(`p99 Latency    : ${percentile(latencies, 99).toFixed(1)} ms`);
}

runLoadTest().catch((err) => {
  console.error('Load test failed:', err);
  process.exit(1);
});
