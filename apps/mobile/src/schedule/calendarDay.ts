import type { Game } from './scheduleData';

// 달력 칸을 1970-01-01부터 센 날수로 표현. 정수라서 비교와 하루 더하기·빼기가 간단함
export type CalendarDay = number;

interface CalendarDate {
  year: number;
  month: number;
  day: number;
  weekday: number;
  key: string;
}

interface KstDateTime extends CalendarDate {
  hours: number;
  minutes: number;
}

type HasResetTime = Pick<Game, 'resetTime'>;

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;
const KST_OFFSET_MS = 9 * MS_PER_HOUR;

function getResetOffsetMs(resetTime: string) {
  const [hours, minutes] = resetTime.split(':').map(Number);
  return (hours * 60 + minutes) * MS_PER_MINUTE;
}

function findLatestResetTime(games: HasResetTime[]) {
  return games.map(({ resetTime }) => resetTime).reduce((a, b) => (a > b ? a : b), '00:00');
}

// 계산식은 design-rules.md 달력 칸(하루의 경계)
function timestampToCalendarDay(timestamp: number, resetTime: string): CalendarDay {
  return Math.floor((timestamp + KST_OFFSET_MS - getResetOffsetMs(resetTime)) / MS_PER_DAY);
}

export function getStartDay(startTimestamp: number, resetTime: string): CalendarDay {
  return timestampToCalendarDay(startTimestamp, resetTime);
}

// 리셋 정각에 끝나는 일정이 다음 날 칸으로 넘어가지 않게 1분을 뺌(design-rules.md 달력 칸)
export function getEndDay(endTimestamp: number, resetTime: string): CalendarDay {
  return timestampToCalendarDay(endTimestamp - MS_PER_MINUTE, resetTime);
}

// '오늘'은 모든 게임 중 가장 늦은 리셋 시각에 바뀜(design-rules.md 달력)
export function getToday(now: number, games: HasResetTime[]): CalendarDay {
  return timestampToCalendarDay(now, findLatestResetTime(games));
}

export function getTomorrowStart(now: number, games: HasResetTime[]): number {
  return (getToday(now, games) + 1) * MS_PER_DAY - KST_OFFSET_MS + getResetOffsetMs(findLatestResetTime(games));
}

// month는 1~12. 범위를 넘으면 앞뒤 해로 넘어감(13월 = 다음 해 1월)
export function dateToCalendarDay(year: number, month: number, day: number): CalendarDay {
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

export function calendarDayToDate(calendarDay: CalendarDay): CalendarDate {
  const date = new Date(calendarDay * MS_PER_DAY);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    weekday: date.getUTCDay(),
    key: date.toISOString().slice(0, 10),
  };
}

// 달력 칸이 아니라 실제 날짜와 시각. 휴대폰의 시간대와 상관없이 KST(design-rules.md 표시 시간대)
export function timestampToKstDateTime(timestamp: number): KstDateTime {
  const msInDay = (timestamp + KST_OFFSET_MS) % MS_PER_DAY;
  return {
    ...calendarDayToDate(timestampToCalendarDay(timestamp, '00:00')),
    hours: Math.floor(msInDay / MS_PER_HOUR),
    minutes: Math.floor((msInDay % MS_PER_HOUR) / MS_PER_MINUTE),
  };
}
