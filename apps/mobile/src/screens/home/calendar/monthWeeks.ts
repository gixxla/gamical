import { calendarDayToDate, dateToCalendarDay, type CalendarDay } from '../../../schedule/calendarDay';
import type { Holiday } from '../../../schedule/scheduleData';

import type { DayCell } from './calendarTypes';
import { createLaneCell } from './laneCell';
import type { Lane } from './lanes';
import type { Month } from './months';
import { isWeekend } from './weekdays';

export interface CalendarData {
  lanes: Lane[];
  holidays: Holiday[];
  today: CalendarDay;
}

interface MonthInput extends CalendarData, Month {}

const DAYS_PER_WEEK = 7;

// 그 달의 날짜가 있는 주의 일요일들(design-rules.md 달력: 달마다 4~6주)
function findWeekStarts(year: number, month: number): CalendarDay[] {
  const firstDay = dateToCalendarDay(year, month, 1);
  const nextMonthDay = dateToCalendarDay(year, month + 1, 1);
  const weekStarts: CalendarDay[] = [];
  for (let day = firstDay - calendarDayToDate(firstDay).weekday; day < nextMonthDay; day += DAYS_PER_WEEK) {
    weekStarts.push(day);
  }
  return weekStarts;
}

export function countWeeks({ year, month }: Month) {
  return findWeekStarts(year, month).length;
}

function createDayCell(
  calendarDay: CalendarDay,
  { month, lanes, today }: MonthInput,
  holidayKeys: Set<string>,
): DayCell {
  const date = calendarDayToDate(calendarDay);
  const isOutside = date.month !== month;
  return {
    key: date.key,
    calendarDay,
    day: date.day,
    isOutside,
    isOffday: isWeekend(date.weekday) || holidayKeys.has(date.key),
    isToday: calendarDay === today && !isOutside,
    lanes: lanes.map(({ timeline, color }) => createLaneCell(timeline, color, calendarDay)),
  };
}

export function createMonthWeeks(input: MonthInput): DayCell[][] {
  const holidayKeys = new Set(input.holidays.map(({ date }) => date));
  return findWeekStarts(input.year, input.month).map((weekStart) =>
    Array.from({ length: DAYS_PER_WEEK }, (_, offset) => createDayCell(weekStart + offset, input, holidayKeys)),
  );
}
