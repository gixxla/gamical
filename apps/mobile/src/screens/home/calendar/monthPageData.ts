import { calendarDateOf, gameDayOf, type GameDay } from '../../../schedule/gameDay';
import type { GameTimeline } from '../../../schedule/gameTimeline';
import type { Holiday } from '../../../schedule/scheduleData';
import type { DayCell, MonthPageData } from './calendarTypes';
import { createLaneCell } from './laneCell';

const DAYS_PER_WEEK = 7;
const SUNDAY = 0;
const SATURDAY = 6;

// 배열 순서가 레인 순서(사용자가 정한 게임 우선순위)
export type Lane = { timeline: GameTimeline; color: string };

type MonthInput = { year: number; month: number; lanes: Lane[]; holidays: Holiday[] };

// 그 달의 날짜가 있는 주의 일요일들(design-rules.md 달력: 달마다 4~6주)
function findWeekStarts(year: number, month: number): GameDay[] {
  const firstDay = gameDayOf(year, month, 1);
  const nextMonthDay = gameDayOf(year, month + 1, 1);
  const weekStarts: GameDay[] = [];
  for (let day = firstDay - calendarDateOf(firstDay).weekday; day < nextMonthDay; day += DAYS_PER_WEEK) {
    weekStarts.push(day);
  }
  return weekStarts;
}

function createDayCell(gameDay: GameDay, month: number, lanes: Lane[], holidayKeys: Set<string>): DayCell {
  const date = calendarDateOf(gameDay);
  const isWeekend = date.weekday === SUNDAY || date.weekday === SATURDAY;
  return {
    key: date.key,
    day: date.day,
    isOutside: date.month !== month,
    isOffday: isWeekend || holidayKeys.has(date.key),
    lanes: lanes.map(({ timeline, color }) => createLaneCell(timeline, color, gameDay)),
  };
}

export function createMonthPage({ year, month, lanes, holidays }: MonthInput): MonthPageData {
  const holidayKeys = new Set(holidays.map(({ date }) => date));
  const weeks = findWeekStarts(year, month).map((weekStart) =>
    Array.from({ length: DAYS_PER_WEEK }, (_, offset) => createDayCell(weekStart + offset, month, lanes, holidayKeys)),
  );
  return { key: `${year}-${String(month).padStart(2, '0')}`, label: String(month), weeks };
}
