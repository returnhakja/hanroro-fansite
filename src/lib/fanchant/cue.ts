import type { ILyricLine, ILyricSegment } from '@/lib/db/models/Fanchant';

/**
 * 응원법 화면용 가사 축약 (저작권 대응)
 *
 * 가사 전문을 그대로 싣지 않도록, 응원 타이밍을 알 수 있는 최소한만 남긴다.
 * - 응원·박수·간주 줄은 그대로 보여준다.
 * - 응원(또는 박수) 바로 앞 한로로 줄은 앞 CUE_WORDS 어절만 "신호어"로 남긴다.
 * - 그 밖의 연속된 한로로 줄은 "♪ 한로로 파트 N줄"로 접는다.
 * - 한 줄 안에 응원이 섞인 줄은 응원 부분은 그대로, 한로로 부분만 신호어로 줄인다.
 *
 * DB 데이터는 건드리지 않고 화면에 그릴 때만 변환한다.
 */
export const CUE_WORDS = 2;

export type DisplayLine =
  | { kind: 'segments'; segments: ILyricSegment[]; isRest: boolean }
  | { kind: 'fold'; count: number };

type LineKind = 'artist' | 'cheer' | 'mixed' | 'rest';

function toCue(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  // 이미 짧으면(주고받는 응원의 한로로 부분 등) 그대로 — 잘린 것처럼 보이지 않게 "…" 없이
  if (words.length <= CUE_WORDS) return words.join(' ');
  return words.slice(0, CUE_WORDS).join(' ') + ' …';
}

function normalize(line: ILyricLine): ILyricSegment[] {
  // 구 포맷({ text, type }) 호환
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = line as any;
  return Array.isArray(line.segments) && line.segments.length > 0
    ? line.segments
    : [{ text: raw.text ?? '', type: raw.type ?? 'artist' }];
}

function classify(segments: ILyricSegment[]): LineKind {
  const types = new Set(segments.map((s) => s.type));
  if (types.size === 1 && types.has('rest')) return 'rest';
  if (types.size === 1 && types.has('artist')) return 'artist';
  if (types.has('artist')) return 'mixed';
  return 'cheer'; // fan / clap (및 그 조합)
}

export function toCueLines(lines: ILyricLine[]): DisplayLine[] {
  const segs = lines.map(normalize);
  const kinds = segs.map(classify);
  const out: DisplayLine[] = [];

  let i = 0;
  while (i < segs.length) {
    const kind = kinds[i];

    if (kind === 'artist') {
      // 연속된 한로로 줄 묶음
      let j = i;
      while (j < segs.length && kinds[j] === 'artist') j++;
      const runLength = j - i;
      const nextIsCheer = j < segs.length && kinds[j] === 'cheer';

      if (nextIsCheer) {
        // 마지막 줄만 신호어로, 나머지는 접기
        if (runLength > 1) out.push({ kind: 'fold', count: runLength - 1 });
        const last = segs[j - 1].map((s) => s.text).join(' ');
        out.push({
          kind: 'segments',
          segments: [{ text: toCue(last), type: 'artist' }],
          isRest: false,
        });
      } else {
        // 다음이 응원이 아니면(간주·한로로+응원 섞인 줄·곡 끝) 통째로 접기
        out.push({ kind: 'fold', count: runLength });
      }
      i = j;
      continue;
    }

    if (kind === 'mixed') {
      out.push({
        kind: 'segments',
        segments: segs[i].map((s, segIdx) =>
          s.type === 'artist'
            ? { text: (segIdx > 0 ? ' ' : '') + toCue(s.text) + ' ', type: 'artist' }
            : s
        ),
        isRest: false,
      });
      i++;
      continue;
    }

    out.push({ kind: 'segments', segments: segs[i], isRest: kind === 'rest' });
    i++;
  }

  return out;
}

/** 멜론 링크 검증: https 주소만 허용 (관리자 입력) */
export function normalizeMelonUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.trim();
  if (!v) return undefined;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}
