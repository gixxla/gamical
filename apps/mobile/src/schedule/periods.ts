import { endGameDay, startGameDay, type GameDay } from './gameDay';
import type { GameBundle, Schedule, ScheduleKind } from './scheduleData';

// 일정 하나에 달력 계산 결과를 붙인 것. 실제 종료 시각은 endTime, 달력에서 끝을 표시할 칸은 endDay
export type Period = {
  schedule: Schedule;
  kind: ScheduleKind;
  isBand: boolean;
  startTime: number;
  // null이면 종료일도 다음 버전도 공지되지 않음
  endTime: number | null;
  startDay: GameDay;
  endDay: GameDay | null;
};

function versionStartTimes({ scheduleTypes, schedules }: GameBundle) {
  const versionTypeIds = scheduleTypes.filter(({ kind }) => kind === 'version').map(({ id }) => id);
  return schedules
    .filter(({ scheduleTypeId }) => versionTypeIds.includes(scheduleTypeId))
    .map(({ startAt }) => Date.parse(startAt))
    .sort((a, b) => a - b);
}

// 종료일이 없으면 다음 버전 시작까지(design-rules.md 종료가 확정되지 않았을 때)
function resolveEndTime(schedule: Schedule, versionStarts: number[]) {
  if (schedule.endAt !== null) return Date.parse(schedule.endAt);
  const startTime = Date.parse(schedule.startAt);
  return versionStarts.find((versionStart) => versionStart > startTime) ?? null;
}

// 새 버전이 시작하는 날, 그 시작 전에 끝나는 일정은 이전 버전의 마지막 날 칸으로 당김(design-rules.md 버전이 바뀔 때)
function pullEndDay(period: Period, versions: Period[]): Period {
  const { startDay, endDay, endTime } = period;
  if (endDay === null || endTime === null) return period;
  const endsBeforeNewVersion = versions.some((version) => version.startDay === endDay && endTime <= version.startTime);
  return endsBeforeNewVersion ? { ...period, endDay: Math.max(startDay, endDay - 1) } : period;
}

export function createPeriods(bundle: GameBundle, resetTime: string): Period[] {
  const types = new Map(bundle.scheduleTypes.map((type) => [type.id, type]));
  const versionStarts = versionStartTimes(bundle);

  const periods = bundle.schedules.flatMap((schedule): Period[] => {
    const type = types.get(schedule.scheduleTypeId);
    if (type === undefined) return [];
    const startTime = Date.parse(schedule.startAt);
    const endTime = resolveEndTime(schedule, versionStarts);
    return [
      {
        schedule,
        kind: type.kind,
        isBand: type.isBand,
        startTime,
        endTime,
        startDay: startGameDay(startTime, resetTime),
        endDay: endTime === null ? null : endGameDay(endTime, resetTime),
      },
    ];
  });

  const versions = periods.filter(({ kind }) => kind === 'version');
  return periods.map((period) => pullEndDay(period, versions));
}
