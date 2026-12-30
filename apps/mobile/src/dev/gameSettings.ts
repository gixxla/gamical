import type { GameSetting } from '../screens/home/calendar/lanes';

// 온보딩과 설정(M2)이 생기기 전까지 쓰는 개발용 게임 순서와 색. 색은 사용자가 고르는 값이라 기본값이 아님(design-rules.md 온보딩)
export const DEV_GAME_SETTINGS: GameSetting[] = [
  { gameId: 'hsr', color: '#7094C4' },
  { gameId: 'nikki', color: '#D1939E' },
  { gameId: 'efd', color: '#DDB231' },
  { gameId: 'ark', color: '#5E8F93' },
];
