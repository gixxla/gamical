import { getEndDay, getStartDay, type CalendarDay } from './calendarDay';
import type { GameBundle, PickupTarget, Schedule, ScheduleKind } from './scheduleData';

export interface PeriodTarget {
  name: string;
  rarity: number;
  attributeNames: string[];
}

// 일정 하나에 달력 계산 결과를 붙인 것. 실제 종료 시각은 endTimestamp, 달력에서 끝을 표시할 칸은 endDay
export interface Period {
  schedule: Schedule;
  kind: ScheduleKind;
  typeName: string;
  isBand: boolean;
  isCharacterPickup: boolean;
  pickupTargets: PeriodTarget[];
  startTimestamp: number;
  // null이면 종료일도 다음 버전도 공지되지 않음
  endTimestamp: number | null;
  startDay: CalendarDay;
  endDay: CalendarDay | null;
}

function findVersionStarts({ scheduleTypes, schedules }: GameBundle) {
  const versionTypeIds = scheduleTypes.filter(({ kind }) => kind === 'version').map(({ id }) => id);
  return schedules
    .filter(({ scheduleTypeId }) => versionTypeIds.includes(scheduleTypeId))
    .map(({ startAt }) => Date.parse(startAt))
    .sort((a, b) => a - b);
}

function findCharacterIds({ pickupTargetTypes, pickupTargets }: GameBundle) {
  const characterTypeIds = pickupTargetTypes.filter(({ kind }) => kind === 'character').map(({ id }) => id);
  return pickupTargets
    .filter(({ pickupTargetTypeId }) => characterTypeIds.includes(pickupTargetTypeId))
    .map(({ id }) => id);
}

function resolveTargets(
  schedule: Schedule,
  targetsById: Map<string, PickupTarget>,
  attributeNames: Map<string, string>,
) {
  return (schedule.pickupTargetIds ?? []).flatMap((targetId): PeriodTarget[] => {
    const target = targetsById.get(targetId);
    if (target === undefined) return [];
    const { name, rarity, attributeIds } = target;
    return [{ name, rarity, attributeNames: attributeIds.flatMap((id) => attributeNames.get(id) ?? []) }];
  });
}

// 종료일이 없으면 다음 버전 시작까지(design-rules.md 종료가 확정되지 않았을 때)
function resolveEndTimestamp(schedule: Schedule, versionStarts: number[]) {
  if (schedule.endAt !== null) return Date.parse(schedule.endAt);
  const startTimestamp = Date.parse(schedule.startAt);
  return versionStarts.find((versionStart) => versionStart > startTimestamp) ?? null;
}

// 새 버전이 시작하는 날, 그 시작 전에 끝나는 일정은 이전 버전의 마지막 날 칸으로 당김(design-rules.md 버전이 바뀔 때)
function pullEndDay(period: Period, versions: Period[]): Period {
  const { startDay, endDay, endTimestamp } = period;
  if (endDay === null || endTimestamp === null) return period;
  const endsBeforeNewVersion = versions.some(
    (version) => version.startDay === endDay && endTimestamp <= version.startTimestamp,
  );
  return endsBeforeNewVersion ? { ...period, endDay: Math.max(startDay, endDay - 1) } : period;
}

export function createPeriods(bundle: GameBundle, resetTime: string): Period[] {
  const typesById = new Map(bundle.scheduleTypes.map((type) => [type.id, type]));
  const versionStarts = findVersionStarts(bundle);
  const characterIds = findCharacterIds(bundle);
  const targetsById = new Map(bundle.pickupTargets.map((target) => [target.id, target]));
  const attributeNames = new Map(bundle.attributes.map(({ id, name }) => [id, name]));

  const periods = bundle.schedules.flatMap((schedule): Period[] => {
    const type = typesById.get(schedule.scheduleTypeId);
    if (type === undefined) return [];
    const startTimestamp = Date.parse(schedule.startAt);
    const endTimestamp = resolveEndTimestamp(schedule, versionStarts);
    return [
      {
        schedule,
        kind: type.kind,
        typeName: type.name,
        isBand: type.isBand,
        isCharacterPickup: schedule.pickupTargetIds?.some((id) => characterIds.includes(id)) ?? false,
        pickupTargets: resolveTargets(schedule, targetsById, attributeNames),
        startTimestamp,
        endTimestamp,
        startDay: getStartDay(startTimestamp, resetTime),
        endDay: endTimestamp === null ? null : getEndDay(endTimestamp, resetTime),
      },
    ];
  });

  const versions = periods.filter(({ kind }) => kind === 'version');
  return periods.map((period) => pullEndDay(period, versions));
}
