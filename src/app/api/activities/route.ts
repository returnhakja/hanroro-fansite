import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Activity from '@/lib/db/models/Activity';
import { PUBLIC_LIST_CACHE_HEADERS, toPublicImageUrl } from '@/lib/media/dataUriImage';

// GET /api/activities - 연도별 활동 목록
// 이미지(base64)는 목록에 싣지 않고 /api/activities/[id]/image 주소만 내려준다.
export async function GET() {
  try {
    await connectDB();

    const docs = await Activity.find().sort({ year: -1, month: 1 }).lean();
    const activities = docs.map((a) => ({
      ...a,
      _id: String(a._id),
      imageUrl: toPublicImageUrl(a.imageUrl, `/api/activities/${a._id}/image`, a.updatedAt),
    }));

    return NextResponse.json({ activities }, { headers: PUBLIC_LIST_CACHE_HEADERS });
  } catch (error) {
    console.error('활동 목록 조회 오류:', error);
    return NextResponse.json(
      { error: '활동 목록을 불러오는 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
