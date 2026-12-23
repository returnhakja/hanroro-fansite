import { NextResponse } from 'next/server';
import { PUBLIC_LIST_CACHE_HEADERS } from '@/lib/media/dataUriImage';
import connectDB from '@/lib/db/mongoose';
import Fanchant from '@/lib/db/models/Fanchant';
import { toCueLines } from '@/lib/fanchant/cue';

// GET /api/fanchants - 응원법 목록 (공개)
// 저작권 대응: 가사 원문(lyrics)은 내려주지 않고, 신호어로 줄인 표시용 줄(lines)만 응답한다.
// 원문은 관리자 API(/api/admin/fanchants)에서만 다룬다.
export async function GET() {
  try {
    await connectDB();
    const docs = await Fanchant.find().sort({ order: 1, createdAt: 1 }).lean();
    const fanchants = docs.map((f) => ({
      _id: String(f._id),
      songTitle: f.songTitle,
      album: f.album,
      albumImageUrl: f.albumImageUrl,
      melonUrl: f.melonUrl,
      order: f.order,
      lines: toCueLines(f.lyrics ?? []),
    }));
    return NextResponse.json({ fanchants }, { headers: PUBLIC_LIST_CACHE_HEADERS });
  } catch (error) {
    console.error('응원법 목록 조회 오류:', error);
    return NextResponse.json(
      { error: '응원법 목록을 불러오는 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
