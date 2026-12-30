import { calendarDayToDate, dateToCalendarDay, type CalendarDay } from '../calendarDay';
import { createGameTimeline } from '../gameTimeline';
import type { Attribute, PickupTarget, PickupTargetType, Schedule, ScheduleType } from '../scheduleData';

type SampleType = 'version' | 'story' | 'pickup' | 'event' | 'cycle';

interface TimelineOptions {
  today?: string;
  resetTime?: string;
  gameId?: string;
}

// 테스트용 가상 게임. 버전이 있는 게임은 version, 없는 게임(명일방주 방식)은 story가 띠를 이룸
const SCHEDULE_TYPES: ScheduleType[] = [
  { id: 'version', kind: 'version', name: '버전', isBand: true },
  { id: 'story', kind: 'event', name: '사이드 스토리', isBand: true },
  { id: 'pickup', kind: 'pickup', name: '한정 헤드헌팅', isBand: false },
  { id: 'event', kind: 'event', name: '기간 한정 이벤트', isBand: false },
  { id: 'cycle', kind: 'cycle', name: '주기 도전', isBand: false },
];

const PICKUP_TARGET_TYPES: PickupTargetType[] = [
  { id: 'character', kind: 'character' },
  { id: 'weapon', kind: 'weapon' },
  { id: 'outfit', kind: 'outfit' },
];

const ATTRIBUTES: Attribute[] = [
  { id: 'fire', name: '불' },
  { id: 'guard', name: '가드' },
  { id: 'sword', name: '한손검' },
  { id: 'elegant', name: '우아' },
];

// 유형마다 픽업 대상 하나. ID는 유형과 같음
const PICKUP_TARGETS: PickupTarget[] = [
  { id: 'character', pickupTargetTypeId: 'character', name: '가상 인물', rarity: 6, attributeIds: ['fire', 'guard'] },
  { id: 'weapon', pickupTargetTypeId: 'weapon', name: '가상 검', rarity: 6, attributeIds: ['sword'] },
  { id: 'outfit', pickupTargetTypeId: 'outfit', name: '가상 의상', rarity: 5, attributeIds: ['elegant'] },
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

export function setPickupTarget(item: Schedule, targetId: 'character' | 'weapon' | 'outfit'): Schedule {
  return { ...item, pickupTargetIds: [targetId] };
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
    {
      gameId,
      scheduleTypes: SCHEDULE_TYPES,
      pickupTargetTypes: PICKUP_TARGET_TYPES,
      attributes: ATTRIBUTES,
      pickupTargets: PICKUP_TARGETS,
      schedules,
    },
    parseDay(today),
  );
}
