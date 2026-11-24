import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/mongoose';
import Event from '@/lib/db/models/Event';
import { PUBLIC_LIST_CACHE_HEADERS, toPublicImageUrl } from '@/lib/media/dataUriImage';

// GET /api/events/upcoming - 다가오는 일정 (공개 API)
// 포스터(base64)는 목록에 싣지 않고 /api/events/[id]/poster 주소만 내려준다.
export async function GET() {
  try {
    await connectDB();

    const now = new Date();

    // 오늘 이후의 일정 + 고정된 일정 (과거 포함)
    const docs = await Event.find({
      $or: [{ date: { $gte: now } }, { isPinned: true }],
    })
      .sort({ isPinned: -1, date: 1 })
      .lean();

    const events = docs.map((e) => ({
      ...e,
      _id: String(e._id),
      posterUrl: toPublicImageUrl(e.posterUrl, `/api/events/${e._id}/poster`, e.updatedAt),
    }));

    return NextResponse.json({ events }, { headers: PUBLIC_LIST_CACHE_HEADERS });
  } catch (error) {
    console.error('다가오는 일정 조회 오류:', error);
    return NextResponse.json(
      { error: '일정을 불러오는 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
