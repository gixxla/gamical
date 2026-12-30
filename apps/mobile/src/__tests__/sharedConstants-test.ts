import { GAME_COLORS, MAX_GAMES_PER_USER, NICKNAME_MAX_LENGTH, NICKNAME_MIN_LENGTH } from '@gamical/shared';

function getContrastWithWhite(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

describe('게임 색 견본(design-rules.md 게임 색 견본)', () => {
  it('서로 다른 10색', () => {
    expect(new Set(GAME_COLORS.map((color) => color.value)).size).toBe(10);
  });

  it.each(GAME_COLORS)('$name: 흰색 대비 2.0:1 이상(design-rules.md 색)', ({ value }) => {
    expect(getContrastWithWhite(value)).toBeGreaterThanOrEqual(2);
  });
});

it('게임은 사용자당 최대 5개(design-rules.md 레인)', () => {
  expect(MAX_GAMES_PER_USER).toBe(5);
});

it('별명은 1~4자(design-rules.md 게임 별명)', () => {
  expect([NICKNAME_MIN_LENGTH, NICKNAME_MAX_LENGTH]).toEqual([1, 4]);
});
