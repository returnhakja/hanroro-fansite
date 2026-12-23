import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth';
import { createPresignedUploadUrl } from '@/lib/storage/r2';

/**
 * 통합 업로드 엔드포인트 (Cloudflare R2 presigned URL 발급)
 * - ?type=gallery (기본): 갤러리 이미지/동영상 → gallery/ 접두사
 * - ?type=board            : 게시판 에디터 미디어 → board/ 접두사
 * - ?type=review           : 공연 후기 첨부 이미지 → review/ 접두사
 *
 * 요청: { filename: string, contentType: string }
 * 응답: { uploadUrl: string, publicUrl: string }
 *   → 클라이언트가 uploadUrl 로 PUT(파일) 후, publicUrl 을 저장/사용
 */

// SVG(스크립트 내장 XSS)와 octet-stream(임의 파일)은 제외
const ALLOWED_CONTENT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

const MB = 1024 * 1024;
// 업로드 크기 제한: 로그인 없이 쓰는 게시판·후기는 영상을 더 작게 제한
const MAX_IMAGE_BYTES = 10 * MB;
const MAX_VIDEO_BYTES_ANONYMOUS = 50 * MB; // board, review
const MAX_VIDEO_BYTES_GALLERY = 200 * MB; // gallery (로그인 필요)

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const type = request.nextUrl.searchParams.get('type') ?? 'gallery';
    const prefix =
      type === 'board' ? 'board' : type === 'review' ? 'review' : 'gallery';

    // 게시판/공연 후기는 비로그인(익명) 작성도 허용하므로 로그인 요구하지 않음.
    // 갤러리 업로드는 계속 로그인 필요.
    const ANONYMOUS_PREFIXES = ['board', 'review'];
    if (!ANONYMOUS_PREFIXES.includes(prefix)) {
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.json(
          { error: '로그인이 필요합니다' },
          { status: 401 }
        );
      }
    }

    const { filename, contentType, size } = (await request.json()) as {
      filename?: string;
      contentType?: string;
      size?: number;
    };

    if (!filename || !contentType) {
      return NextResponse.json(
        { error: 'filename과 contentType이 필요합니다' },
        { status: 400 }
      );
    }

    if (!ALLOWED_CONTENT_TYPES.includes(contentType)) {
      return NextResponse.json(
        { error: '허용되지 않은 파일 형식입니다' },
        { status: 400 }
      );
    }

    // 크기 검증: 서명에 content-length 를 넣어 실제로 이 크기만 올라가게 한다
    if (typeof size !== 'number' || !Number.isInteger(size) || size <= 0) {
      return NextResponse.json(
        { error: '파일 크기 정보가 필요합니다. 페이지를 새로고침한 뒤 다시 시도해주세요' },
        { status: 400 }
      );
    }
    const isVideo = contentType.startsWith('video/');
    const maxBytes = isVideo
      ? prefix === 'gallery'
        ? MAX_VIDEO_BYTES_GALLERY
        : MAX_VIDEO_BYTES_ANONYMOUS
      : MAX_IMAGE_BYTES;
    if (size > maxBytes) {
      return NextResponse.json(
        { error: `${isVideo ? '동영상은' : '이미지는'} ${maxBytes / MB}MB 이하만 올릴 수 있어요` },
        { status: 413 }
      );
    }

    // 경로 조작 방지: 파일명 정규화 후 서버에서 접두사/타임스탬프 부여
    const sanitized = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `${prefix}/${Date.now()}-${sanitized}`;

    const { uploadUrl, publicUrl } = await createPresignedUploadUrl(
      key,
      contentType,
      600,
      size
    );

    return NextResponse.json({ uploadUrl, publicUrl });
  } catch (error) {
    console.error('업로드 URL 발급 오류:', error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 }
    );
  }
}
