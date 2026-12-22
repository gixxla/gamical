import { GAME_COLORS, MAX_GAMES_PER_USER } from '@gamical/shared';

export const DAYS_PER_WEEK = 7;
export const WEEKS_PER_PAGE = 6;

export type BandState = 'full' | 'start' | 'end' | 'single' | 'none' | 'fade-end';
export type MarkerKind = 'pickup' | 'event' | 'cycle';

export type LaneCell = {
  color: string;
  band: BandState;
  starts: MarkerKind[];
  ends: MarkerKind[];
  hasMultipleEnds: boolean;
};

export type DayCell = {
  key: string;
  day: number;
  isOutside: boolean;
  isOffday: boolean;
  lanes: LaneCell[];
};

export type MonthPageData = {
  key: string;
  label: string;
  weeks: DayCell[][];
};

// normal은 실제와 비슷한 양, heavy는 모든 칸에 띠와 마커가 있는 최악의 경우
export type Density = 'normal' | 'heavy';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const BAND_LENGTH_DAYS = 42;

// 시작·끝 순서는 design-rules.md 순서(괄호 규칙)를 따름
const START_ORDER: MarkerKind[] = ['pickup', 'event', 'cycle'];
const END_ORDER: MarkerKind[] = ['cycle', 'event', 'pickup'];

function positiveModulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

function bandStateAt(lane: number, dayInBand: number): BandState {
  if (dayInBand === 0) return 'start';
  if (dayInBand === BAND_LENGTH_DAYS - 1) return lane === MAX_GAMES_PER_USER - 1 ? 'fade-end' : 'end';
  return 'full';
}

function createLaneCell(lane: number, epochDay: number, density: Density): LaneCell {
  const dayInBand = positiveModulo(epochDay + lane * 9, BAND_LENGTH_DAYS);
  const color = GAME_COLORS[lane * 2].value;
  const band = bandStateAt(lane, dayInBand);

  if (density === 'heavy') {
    const isStartDay = (epochDay + lane) % 2 === 0;
    return {
      color,
      band,
      starts: isStartDay ? START_ORDER : [],
      ends: isStartDay ? [] : END_ORDER,
      hasMultipleEnds: !isStartDay,
    };
  }

  const starts = START_ORDER.filter((_, index) => dayInBand % 21 === index * 7);
  const ends = END_ORDER.filter((_, index) => dayInBand % 21 === 20 - index);
  return { color, band, starts, ends, hasMultipleEnds: ends.includes('event') };
}

export function createMonth(year: number, monthIndex: number, density: Density): MonthPageData {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const firstEpochDay = first.getTime() / MS_PER_DAY - first.getUTCDay();

  const weeks = Array.from({ length: WEEKS_PER_PAGE }, (_, week) =>
    Array.from({ length: DAYS_PER_WEEK }, (_, weekday): DayCell => {
      const epochDay = firstEpochDay + week * DAYS_PER_WEEK + weekday;
      const date = new Date(epochDay * MS_PER_DAY);
      return {
        key: String(epochDay),
        day: date.getUTCDate(),
        isOutside: date.getUTCMonth() !== first.getUTCMonth(),
        isOffday: weekday === 0 || weekday === 6,
        lanes: Array.from({ length: MAX_GAMES_PER_USER }, (_, lane) => createLaneCell(lane, epochDay, density)),
      };
    }),
  );

  const label = `${first.getUTCFullYear()}.${first.getUTCMonth() + 1}`;
  return { key: label, label, weeks };
}

export function createMonths(count: number, density: Density): MonthPageData[] {
  return Array.from({ length: count }, (_, index) => createMonth(2026, index, density));
}
