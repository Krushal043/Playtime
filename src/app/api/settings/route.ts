import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import Setting from '@/backend/models/Setting';
import { withCircuitBreaker } from '@/backend/lib/circuitBreaker';

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

export async function GET() {
  try {
    const settingsMap = await withCircuitBreaker(
      'mongodb',
      async () => {
        await connectToDatabase();
        const settings = await Setting.find({}).lean();
        const map: Record<string, any> = {};
        settings.forEach((s) => {
          map[s.key] = s.value;
        });
        return map;
      },
      () => ({})
    );

    return NextResponse.json(
      { success: true, settings: settingsMap },
      { headers: PUBLIC_CACHE_HEADERS }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: true, settings: {}, degraded: true },
      { headers: PUBLIC_CACHE_HEADERS }
    );
  }
}
