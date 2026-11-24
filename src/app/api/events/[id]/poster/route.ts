import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db/mongoose';
import Event from '@/lib/db/models/Event';
import { dataUriImageResponse } from '@/lib/media/dataUriImage';

// GET /api/events/[id]/poster - 일정 포스터 이미지 (DB의 base64 → 이미지 바이트, 장기 캐시)
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: '잘못된 요청입니다' }, { status: 400 });
    }
    await connectDB();
    const event = await Event.findById(id).select('posterUrl').lean<{ posterUrl?: string }>();
    return dataUriImageResponse(event?.posterUrl);
  } catch (error) {
    console.error('일정 포스터 서빙 오류:', error);
    return NextResponse.json({ error: '포스터를 불러오지 못했습니다' }, { status: 500 });
  }
}
