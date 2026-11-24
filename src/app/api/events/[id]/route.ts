import { NextResponse } from "next/server";
import connectDB from "@/lib/db/mongoose";
import Event from "@/lib/db/models/Event";
import { PUBLIC_LIST_CACHE_HEADERS, toPublicImageUrl } from "@/lib/media/dataUriImage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await connectDB();

    const doc = await Event.findById(id).lean();
    if (!doc) {
      return NextResponse.json(
        { error: "이벤트를 찾을 수 없습니다" },
        { status: 404 },
      );
    }

    // 포스터는 base64 대신 이미지 주소로
    const event = {
      ...doc,
      _id: String(doc._id),
      posterUrl: toPublicImageUrl(doc.posterUrl, `/api/events/${doc._id}/poster`, doc.updatedAt),
    };

    return NextResponse.json({ event }, { headers: PUBLIC_LIST_CACHE_HEADERS });
  } catch (error) {
    console.error("이벤트 조회 오류:", error);
    return NextResponse.json(
      { error: "이벤트를 불러오는 중 오류가 발생했습니다" },
      { status: 500 },
    );
  }
}
