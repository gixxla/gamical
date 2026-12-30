import { calendarDateOf, gameDayOf, type GameDay } from '../../../schedule/gameDay';
import type { Holiday } from '../../../schedule/scheduleData';
import type { DayCell, MonthPageData } from './calendarTypes';
import { createLaneCell } from './laneCell';
import type { Lane } from './lanes';
import { monthKey, type Month } from './months';
import { isWeekend } from './weekdays';

const DAYS_PER_WEEK = 7;

export type CalendarData = { lanes: Lane[]; holidays: Holiday[]; today: GameDay };

type MonthInput = CalendarData & Month;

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

function createDayCell(gameDay: GameDay, { month, lanes, today }: MonthInput, holidayKeys: Set<string>): DayCell {
  const date = calendarDateOf(gameDay);
  const isOutside = date.month !== month;
  return {
    key: date.key,
    day: date.day,
    isOutside,
    isOffday: isWeekend(date.weekday) || holidayKeys.has(date.key),
    isToday: gameDay === today && !isOutside,
    lanes: lanes.map(({ timeline, color }) => createLaneCell(timeline, color, gameDay)),
  };
}

export function createMonthPage(input: MonthInput): MonthPageData {
  const { year, month } = input;
  const holidayKeys = new Set(input.holidays.map(({ date }) => date));
  const weeks = findWeekStarts(year, month).map((weekStart) =>
    Array.from({ length: DAYS_PER_WEEK }, (_, offset) => createDayCell(weekStart + offset, input, holidayKeys)),
  );
  return { key: monthKey(input), label: String(month), weeks };
}
