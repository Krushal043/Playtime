import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/backend/lib/mongodb';
import VideoReel from '@/backend/models/VideoReel';
import { INFLUENCER_VIDEOS } from '@/shared/data/influencerVideos';
import { optimizeCloudinaryUrl } from '@/backend/lib/cloudinary';
import { withCircuitBreaker } from '@/backend/lib/circuitBreaker';

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

export async function GET() {
  try {
    const videos = await withCircuitBreaker(
      'mongodb',
      async () => {
        await connectToDatabase();
        const rows = await VideoReel.find({ isPublished: true })
          .sort({ sortOrder: 1, createdAt: -1 })
          .lean();
        return rows && rows.length > 0 ? rows : INFLUENCER_VIDEOS;
      },
      () => INFLUENCER_VIDEOS
    );

    const optimizedVideos = videos.map((v: any) => ({
      ...v,
      avatar: optimizeCloudinaryUrl(v.avatar),
      videoUrl: optimizeCloudinaryUrl(v.videoUrl),
      poster: optimizeCloudinaryUrl(v.poster),
      productImage: optimizeCloudinaryUrl(v.productImage),
    }));

    return NextResponse.json(
      { success: true, videos: optimizedVideos },
      { headers: PUBLIC_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error('Public videos fetch error:', error);
    return NextResponse.json(
      { success: true, videos: INFLUENCER_VIDEOS },
      { headers: PUBLIC_CACHE_HEADERS }
    );
  }
}
