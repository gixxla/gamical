import type { GameSetting } from '../screens/home/calendar/lanes';

// 온보딩과 설정(M2)이 생기기 전까지 쓰는 개발용 게임 순서·별명·색. 색은 사용자가 고르는 값이라 기본값이 아님(design-rules.md 온보딩)
export const DEV_GAME_SETTINGS: GameSetting[] = [
  { gameId: 'hsr', nickname: '스타레일', color: '#7094C4' },
  { gameId: 'nikki', nickname: '니키', color: '#D1939E' },
  { gameId: 'efd', nickname: '엔드필드', color: '#DDB231' },
  { gameId: 'ark', nickname: '명일방주', color: '#5E8F93' },
];
