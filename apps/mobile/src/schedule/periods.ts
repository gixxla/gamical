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

type VersionChange = { day: GameDay; time: number };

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

// 이전 버전의 끝과 다음 버전의 시작이 같은 게임일인 경우만 찾음
function findVersionChanges(periods: Period[]): VersionChange[] {
  const versions = periods.filter(({ kind }) => kind === 'version').sort((a, b) => a.startTime - b.startTime);
  return versions.slice(1).flatMap((next, index) => {
    const previous = versions[index];
    if (previous.endTime === null || previous.endDay !== next.startDay) return [];
    return [{ day: next.startDay, time: Math.max(previous.endTime, next.startTime) }];
  });
}

// 이전 버전과 함께 끝나는 일정의 끝을 하루 앞 칸으로 당김(design-rules.md 버전이 바뀔 때)
function pullEndDay(period: Period, changes: VersionChange[]): Period {
  const { startDay, endDay, endTime } = period;
  if (endDay === null || endTime === null) return period;
  const closesWithVersion = changes.some(({ day, time }) => day === endDay && endTime <= time);
  return closesWithVersion ? { ...period, endDay: Math.max(startDay, endDay - 1) } : period;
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

  const changes = findVersionChanges(periods);
  return periods.map((period) => pullEndDay(period, changes));
}
