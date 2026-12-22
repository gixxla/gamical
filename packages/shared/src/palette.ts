// 배열 순서가 색 고르기 화면의 표시 순서(design-rules.md 게임 색 견본)
export const GAME_COLORS = [
  { name: '레드', value: '#CE615E' },
  { name: '오렌지', value: '#D89563' },
  { name: '옐로', value: '#DDB231' },
  { name: '올리브', value: '#859A45' },
  { name: '그린', value: '#57A170' },
  { name: '틸', value: '#5E8F93' },
  { name: '블루', value: '#7094C4' },
  { name: '퍼플', value: '#A287C1' },
  { name: '로즈', value: '#D1939E' },
  { name: '브라운', value: '#8D7764' },
] as const;

export type GameColor = (typeof GAME_COLORS)[number]['value'];
