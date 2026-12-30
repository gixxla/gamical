import { calendarDateOf, type GameDay } from '../../../schedule/gameDay';
import type { Lane } from './lanes';

// month는 1~12
export type Month = { year: number; month: number };

const MONTHS_PER_YEAR = 12;

export const monthKey = ({ year, month }: Month) => `${year}-${String(month).padStart(2, '0')}`;

export function monthOf(day: GameDay): Month {
  const { year, month } = calendarDateOf(day);
  return { year, month };
}

const monthIndex = ({ year, month }: Month) => year * MONTHS_PER_YEAR + month - 1;

const monthAt = (index: number): Month => ({
  year: Math.floor(index / MONTHS_PER_YEAR),
  month: (index % MONTHS_PER_YEAR) + 1,
});

// 일정이 있는 첫 달부터 마지막 달까지(design-rules.md 연·월 이동 시트). 오늘이 있는 달은 항상 포함
export function listMonths(lanes: Lane[], today: GameDay): Month[] {
  const periods = lanes.flatMap(({ timeline }) => [...timeline.bands, ...timeline.items]);
  const indexes = periods
    .flatMap(({ startDay, endDay }) => [startDay, endDay ?? startDay])
    .concat(today)
    .map((day) => monthIndex(monthOf(day)));
  const first = indexes.reduce((a, b) => Math.min(a, b));
  const last = indexes.reduce((a, b) => Math.max(a, b));
  return Array.from({ length: last - first + 1 }, (_, offset) => monthAt(first + offset));
}
