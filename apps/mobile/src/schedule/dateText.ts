import { calendarDayToDate, timestampToKstDateTime, type CalendarDay } from './calendarDay';

const WEEKDAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

// 예: 13:00
export function formatTime(timestamp: number) {
  const { hours, minutes } = timestampToKstDateTime(timestamp);
  return [hours, minutes].map((value) => String(value).padStart(2, '0')).join(':');
}

// 달력 칸이 아니라 실제 날짜. 예: 11/5(목)
export function formatDate(timestamp: number) {
  const { month, day, weekday } = timestampToKstDateTime(timestamp);
  return `${month}/${day}(${WEEKDAY_NAMES[weekday]})`;
}

// 예: 11/5(목) 13:00
export function formatDateTime(timestamp: number) {
  return `${formatDate(timestamp)} ${formatTime(timestamp)}`;
}

// 예: 2026년 11월 5일 (목)
export function formatFullDate(calendarDay: CalendarDay) {
  const { year, month, day, weekday } = calendarDayToDate(calendarDay);
  return `${year}년 ${month}월 ${day}일 (${WEEKDAY_NAMES[weekday]})`;
}
