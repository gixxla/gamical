import { calendarDateOf, gameDayOf, type GameDay } from '../gameDay';
import { createGameTimeline } from '../gameTimeline';
import type { GameBundle, Schedule } from '../scheduleData';

// 테스트용 가상 게임. 버전이 있는 게임은 version, 없는 게임(명일방주 방식)은 story가 띠를 이룸
const SCHEDULE_TYPES: GameBundle['scheduleTypes'] = [
  { id: 'version', kind: 'version', isBand: true },
  { id: 'story', kind: 'event', isBand: true },
  { id: 'pickup', kind: 'pickup', isBand: false },
  { id: 'event', kind: 'event', isBand: false },
  { id: 'cycle', kind: 'cycle', isBand: false },
];

type SampleType = 'version' | 'story' | 'pickup' | 'event' | 'cycle';

// 시각은 KST '2026-11-05 13:00' 형식
const toIso = (kst: string) => `${kst.replace(' ', 'T')}+09:00`;

export const timeOf = (kst: string) => Date.parse(toIso(kst));

export function dayOf(date: string): GameDay {
  const [year, month, day] = date.split('-').map(Number);
  return gameDayOf(year, month, day);
}

export const dateOf = (day: GameDay | null) => (day === null ? null : calendarDateOf(day).key);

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

export const estimated = (item: Schedule): Schedule => ({ ...item, isEstimated: true });

type TimelineOptions = { today?: string; resetTime?: string; gameId?: string };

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
