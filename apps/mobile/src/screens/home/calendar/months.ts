import { calendarDayToDate, type CalendarDay } from '../../../schedule/calendarDay';

import type { Lane } from './lanes';

// month는 1~12
export interface Month {
  year: number;
  month: number;
}

const MONTHS_PER_YEAR = 12;
const PAGE_POSITION_TOLERANCE = 0.02;

export function getMonthKey({ year, month }: Month) {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function calendarDayToMonth(day: CalendarDay): Month {
  const { year, month } = calendarDayToDate(day);
  return { year, month };
}

function monthToIndex({ year, month }: Month) {
  return year * MONTHS_PER_YEAR + month - 1;
}

function indexToMonth(index: number): Month {
  return { year: Math.floor(index / MONTHS_PER_YEAR), month: (index % MONTHS_PER_YEAR) + 1 };
}

// 화면에 걸친 달들. position은 첫 달에서 몇 달만큼 넘겼는지이며, 넘기는 중에는 두 달 사이의 소수
export function listMonthsInView(months: Month[], position: number): Month[] {
  const nearest = Math.round(position);
  // 기기에 따라 멈춘 위치가 화면 폭의 배수에서 조금 어긋남
  if (Math.abs(position - nearest) < PAGE_POSITION_TOLERANCE) return months.slice(Math.max(nearest, 0), nearest + 1);
  return months.slice(Math.max(Math.floor(position), 0), Math.floor(position) + 2);
}

// 일정이 있는 첫 달부터 마지막 달까지(design-rules.md 연·월 이동 시트). 오늘이 있는 달은 항상 포함
export function listMonths(lanes: Lane[], today: CalendarDay): Month[] {
  const periods = lanes.flatMap(({ timeline }) => [...timeline.bands, ...timeline.items]);
  const indexes = periods
    .flatMap(({ startDay, endDay }) => [startDay, endDay ?? startDay])
    .concat(today)
    .map((day) => monthToIndex(calendarDayToMonth(day)));
  const first = Math.min(...indexes);
  const last = Math.max(...indexes);
  return Array.from({ length: last - first + 1 }, (_, offset) => indexToMonth(first + offset));
}
