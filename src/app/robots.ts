import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        // 셋리스트·응원법·차트·일정 등은 화면 내용을 브라우저에서 아래 공개 API로 불러온다.
        // /api/ 전체를 막으면 검색엔진이 페이지를 그릴 때 데이터를 못 받아
        // "등록된 공연이 없습니다", "차트를 불러오지 못했어요" 같은 빈 화면이 색인된다.
        // 그래서 공개 읽기 API 만 허용한다 (더 구체적인 Allow 가 Disallow /api/ 보다 우선).
        allow: [
          '/',
          '/api/concerts',
          '/api/setlists/active',
          '/api/fanchants',
          '/api/songs/chart',
          '/api/songs/setlist-stats',
          '/api/events/',
          '/api/activities',
          '/api/banners',
          '/api/board',
          '/api/images',
          '/api/youtube/playlists',
        ],
        // /contact/ 는 뒤 슬래시가 있어야 문의 상세(/contact/[id])만 막고
        // 문의 작성 폼인 /contact 자체는 그대로 색인 허용됨
        disallow: ['/api/', '/upload/', '/admin/', '/mypage', '/contact/', '/~offline'],
      },
    ],
    sitemap: 'https://www.hanroro.co.kr/sitemap.xml',
  };
}
