import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db/mongoose';
import Activity from '@/lib/db/models/Activity';
import { dataUriImageResponse } from '@/lib/media/dataUriImage';

// GET /api/activities/[id]/image - 연대기 이미지 (DB의 base64 → 이미지 바이트, 장기 캐시)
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
    const activity = await Activity.findById(id).select('imageUrl').lean<{ imageUrl?: string }>();
    return dataUriImageResponse(activity?.imageUrl);
  } catch (error) {
    console.error('연대기 이미지 서빙 오류:', error);
    return NextResponse.json({ error: '이미지를 불러오지 못했습니다' }, { status: 500 });
  }
}
