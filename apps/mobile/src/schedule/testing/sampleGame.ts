import { calendarDateOf, gameDayOfDate, type GameDay } from '../gameDay';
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
function toIso(kst: string) {
  return `${kst.replace(' ', 'T')}+09:00`;
}

export function timestampOf(kst: string) {
  return Date.parse(toIso(kst));
}

export function dayOf(date: string): GameDay {
  const [year, month, day] = date.split('-').map(Number);
  return gameDayOfDate(year, month, day);
}

export function dateOf(day: GameDay | null) {
  return day === null ? null : calendarDateOf(day).key;
}

export function schedule(type: SampleType, start: string, end: string | null, name: string = type): Schedule {
  return {
    id: `${type}.${start}.${name}`,
    scheduleTypeId: type,
    name,
    startAt: toIso(start),
    endAt: end === null ? null : toIso(end),
    isEstimated: false,
  };
}

export function estimated(item: Schedule): Schedule {
  return { ...item, isEstimated: true };
}

export function timelineOf(
  schedules: Schedule[],
  { today = '2026-11-15', resetTime = '05:00', gameId = 'sample' }: TimelineOptions = {},
) {
  return createGameTimeline(
    { id: gameId, resetTime },
    { gameId, scheduleTypes: SCHEDULE_TYPES, schedules },
    dayOf(today),
  );
}
