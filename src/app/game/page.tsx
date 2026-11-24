import type { Metadata } from "next";
import {
  HubWrapper,
  HubHeader,
  HubTitle,
  HubSub,
  GameGrid,
  GameCard,
  GameIcon,
  GameName,
  GameDesc,
} from "./GameHub.styles";

const BASE_URL = "https://www.hanroro.co.kr";

export const metadata: Metadata = {
  title: "게임",
  description: "한로로 팬사이트의 미니게임을 즐겨보세요.",
  openGraph: {
    title: "게임 | 한로로 팬사이트",
    description: "한로로 팬사이트의 미니게임을 즐겨보세요.",
    url: `${BASE_URL}/game`,
    type: "website",
  },
  alternates: {
    canonical: `${BASE_URL}/game`,
  },
};

const IconMusic = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);

const IconTimer = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l3 2M9 2h6" />
  </svg>
);

const IconCalendar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const IconRhythm = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 20V10M9 20V4M14 20V13M19 20V7" />
  </svg>
);

export default function GameHubPage() {
  return (
    <HubWrapper>
      <HubHeader>
        <HubTitle>게임</HubTitle>
        <HubSub>즐기고 싶은 게임을 골라보세요</HubSub>
      </HubHeader>
      <GameGrid>
        {/*
          음악 맞추기·로로비트는 유튜브 플레이어를 화면에 숨긴 채 소리만 재생하고 있어
          유튜브 API 약관(플레이어 노출 필수)에 맞게 바꿀 때까지 잠시 숨김.
          되살릴 때는 아래 카드 주석을 풀고 next.config.js 의 리다이렉트와 sitemap 항목을 복구.
          <GameCard href="/game/music">
            <GameIcon><IconMusic /></GameIcon>
            <GameName>음악 맞추기</GameName>
            <GameDesc>짧은 스니펫만 듣고 곡 제목을 맞춰보세요. 난이도별 랭킹.</GameDesc>
          </GameCard>
        */}
        <GameCard href="/game/rorosi">
          <GameIcon><IconTimer /></GameIcon>
          <GameName>로로시 게임</GameName>
          <GameDesc>스톱워치를 11.11초에 가장 가깝게 멈춰보세요.</GameDesc>
        </GameCard>
        <GameCard href="/game/concert">
          <GameIcon><IconCalendar /></GameIcon>
          <GameName>공연 맞추기</GameName>
          <GameDesc>무대 사진으로 공연 날짜와 장소를 맞혀보세요.</GameDesc>
        </GameCard>
        {/* 로로비트 — 위와 같은 이유로 잠시 숨김
          <GameCard href="/game/rhythm">
            <GameIcon><IconRhythm /></GameIcon>
            <GameName>로로비트</GameName>
            <GameDesc>노래에 맞춰 떨어지는 노트를 정확한 타이밍에 눌러보세요.</GameDesc>
          </GameCard>
        */}
      </GameGrid>
    </HubWrapper>
  );
}
