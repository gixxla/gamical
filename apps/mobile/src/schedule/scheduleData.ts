// 배포된 일정 데이터 중 날짜 계산에 쓰는 부분. 전체 형식은 erd.md 엔티티
export type ScheduleKind = 'pickup' | 'event' | 'cycle' | 'version';

export interface Game {
  id: string;
  resetTime: string;
}

export interface ScheduleType {
  id: string;
  kind: ScheduleKind;
  isBand: boolean;
}

export interface Schedule {
  id: string;
  scheduleTypeId: string;
  name: string;
  startAt: string;
  // null이면 다음 버전 전까지
  endAt: string | null;
  isEstimated: boolean;
}

export interface GameBundle {
  gameId: string;
  scheduleTypes: ScheduleType[];
  schedules: Schedule[];
}

export interface Holiday {
  date: string;
}

export interface ScheduleData {
  games: Game[];
  bundles: GameBundle[];
  holidays: Holiday[];
}
