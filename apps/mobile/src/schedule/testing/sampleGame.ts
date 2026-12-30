import { calendarDayToDate, dateToCalendarDay, type CalendarDay } from '../calendarDay';
import { createGameTimeline } from '../gameTimeline';
import type { Schedule, ScheduleType } from '../scheduleData';

type SampleType = 'version' | 'story' | 'pickup' | 'event' | 'cycle';

interface TimelineOptions {
  today?: string;
  resetTime?: string;
  gameId?: string;
}

// 테스트용 가상 게임. 버전이 있는 게임은 version, 없는 게임(명일방주 방식)은 story가 띠를 이룸
const SCHEDULE_TYPES: ScheduleType[] = [
  { id: 'version', kind: 'version', isBand: true },
  { id: 'story', kind: 'event', isBand: true },
  { id: 'pickup', kind: 'pickup', isBand: false },
  { id: 'event', kind: 'event', isBand: false },
  { id: 'cycle', kind: 'cycle', isBand: false },
];

// 시각은 KST '2026-11-05 13:00' 형식
function kstToIso(kst: string) {
  return `${kst.replace(' ', 'T')}+09:00`;
}

export function kstToTimestamp(kst: string) {
  return Date.parse(kstToIso(kst));
}

export function parseDay(date: string): CalendarDay {
  const [year, month, day] = date.split('-').map(Number);
  return dateToCalendarDay(year, month, day);
}

export function formatDay(day: CalendarDay | null) {
  return day === null ? null : calendarDayToDate(day).key;
}

export function createSchedule(type: SampleType, start: string, end: string | null, name: string = type): Schedule {
  return {
    id: `${type}.${start}.${name}`,
    scheduleTypeId: type,
    name,
    startAt: kstToIso(start),
    endAt: end === null ? null : kstToIso(end),
    isEstimated: false,
  };
}

export function markEstimated(item: Schedule): Schedule {
  return { ...item, isEstimated: true };
}

export function createTimeline(
  schedules: Schedule[],
  { today = '2026-11-15', resetTime = '05:00', gameId = 'sample' }: TimelineOptions = {},
) {
  return createGameTimeline(
    { id: gameId, resetTime },
    { gameId, scheduleTypes: SCHEDULE_TYPES, schedules },
    parseDay(today),
  );
}
