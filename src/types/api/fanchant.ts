import type { ILyricLine } from '@/lib/db/models/Fanchant';
import type { DisplayLine } from '@/lib/fanchant/cue';

// ─── 팬챈트 ─────────────────────────────────────────────────────
export interface Fanchant {
  _id: string;
  songTitle: string;
  album: string;
  albumImageUrl?: string;
  melonUrl?: string;
  order: number;
  lyrics: ILyricLine[];
}

// 공개 API 응답: 가사 원문(lyrics) 대신 신호어로 줄인 표시용 줄(lines)만 내려준다
export interface PublicFanchant {
  _id: string;
  songTitle: string;
  album: string;
  albumImageUrl?: string;
  melonUrl?: string;
  order: number;
  lines: DisplayLine[];
}

export interface FanchantFormData {
  songTitle: string;
  album: string;
  albumImageUrl?: string;
  melonUrl?: string;
  order: number;
  lyricsRaw: string;
}
