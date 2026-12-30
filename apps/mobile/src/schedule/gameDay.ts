import type { Game } from './scheduleData';

// 게임일을 1970-01-01부터 센 날수로 표현. 정수라서 비교와 하루 더하기·빼기가 간단함
export type GameDay = number;

interface CalendarDate {
  year: number;
  month: number;
  day: number;
  weekday: number;
  key: string;
}

type HasResetTime = Pick<Game, 'resetTime'>;

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;
const KST_OFFSET_MS = 9 * 60 * MS_PER_MINUTE;

function resetOffsetMs(resetTime: string) {
  const [hours, minutes] = resetTime.split(':').map(Number);
  return (hours * 60 + minutes) * MS_PER_MINUTE;
}

function latestResetTime(games: HasResetTime[]) {
  return games.map(({ resetTime }) => resetTime).reduce((a, b) => (a > b ? a : b), '00:00');
}

// 계산식은 design-rules.md 게임일(하루의 경계)
export function gameDayOfStart(timestamp: number, resetTime: string): GameDay {
  return Math.floor((timestamp + KST_OFFSET_MS - resetOffsetMs(resetTime)) / MS_PER_DAY);
}

// 리셋 정각에 끝나는 일정이 다음 날 칸으로 넘어가지 않게 1분을 뺌(design-rules.md 게임일)
export function gameDayOfEnd(timestamp: number, resetTime: string): GameDay {
  return gameDayOfStart(timestamp - MS_PER_MINUTE, resetTime);
}

// '오늘'은 모든 게임 중 가장 늦은 리셋 시각에 바뀜(design-rules.md 달력)
export function todayGameDay(now: number, games: HasResetTime[]): GameDay {
  return gameDayOfStart(now, latestResetTime(games));
}

// '오늘'이 다음 날로 바뀌는 시각
export function nextDayChangeTimestamp(now: number, games: HasResetTime[]): number {
  return (todayGameDay(now, games) + 1) * MS_PER_DAY - KST_OFFSET_MS + resetOffsetMs(latestResetTime(games));
}

// month는 1~12. 범위를 넘으면 앞뒤 해로 넘어감(13월 = 다음 해 1월)
export function gameDayOfDate(year: number, month: number, day: number): GameDay {
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

export function calendarDateOf(gameDay: GameDay): CalendarDate {
  const date = new Date(gameDay * MS_PER_DAY);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    weekday: date.getUTCDay(),
    key: date.toISOString().slice(0, 10),
  };
}
