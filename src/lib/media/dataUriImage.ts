import { NextResponse } from 'next/server';

/**
 * DB에 base64 data URI 로 저장된 이미지(공연·일정 포스터, 연대기 사진 등)를
 * 목록 API 에 통째로 싣지 않고, 별도 이미지 주소로 한 번만 내려주기 위한 도구.
 *
 * 배경: /api/events/upcoming(1.8MB), /api/activities(2.1MB) 응답의 99%가 이미지였고
 * CDN 캐시도 없어 방문마다 Vercel Fast Origin Transfer 를 소모했다.
 */

const DATA_URI_RE = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/;

export function isDataUri(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('data:image/');
}

/**
 * 공개 응답에 넣을 이미지 주소.
 * - data URI 면 `${path}?v=${버전}` (버전은 updatedAt → 이미지가 바뀌면 주소도 바뀌어 캐시가 자동 갱신)
 * - http(s) 주소면 그대로
 */
export function toPublicImageUrl(
  value: string | undefined | null,
  path: string,
  version?: Date | string | number | null
): string | undefined {
  if (!value) return undefined;
  if (!isDataUri(value)) return value;
  const v = version ? new Date(version).getTime() : 0;
  return `${path}?v=${v}`;
}

/** data URI 를 실제 이미지 바이트로 응답 (CDN·브라우저 장기 캐시) */
export function dataUriImageResponse(value: string | undefined | null): NextResponse {
  if (!value) {
    return NextResponse.json({ error: '이미지가 없습니다' }, { status: 404 });
  }
  const match = DATA_URI_RE.exec(value);
  if (!match) {
    if (/^https?:\/\//.test(value)) return NextResponse.redirect(value);
    return NextResponse.json({ error: '지원하지 않는 이미지 형식입니다' }, { status: 415 });
  }
  const [, mimeType, base64] = match;
  const buffer = Buffer.from(base64, 'base64');
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': mimeType,
      'Content-Length': String(buffer.length),
      // 주소에 ?v=버전 이 붙어 있어 내용이 바뀌면 주소도 바뀐다 → 1년 캐시
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    },
  });
}

/** 공개 목록·상세 API 공통 CDN 캐시: 1분 신선, 이후 5분간은 옛 응답을 주면서 백그라운드 갱신 */
export const PUBLIC_LIST_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};
