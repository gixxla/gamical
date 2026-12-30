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

// character는 캐릭터·오퍼레이터, weapon은 광추·무기, outfit은 의상
type PickupTargetKind = 'character' | 'weapon' | 'outfit';

export interface PickupTargetType {
  id: string;
  kind: PickupTargetKind;
}

export interface PickupTarget {
  id: string;
  pickupTargetTypeId: string;
}

export interface Schedule {
  id: string;
  scheduleTypeId: string;
  name: string;
  startAt: string;
  // null이면 다음 버전 전까지
  endAt: string | null;
  isEstimated: boolean;
  // 픽업에만 있음
  pickupTargetIds?: string[];
}

export interface GameBundle {
  gameId: string;
  scheduleTypes: ScheduleType[];
  pickupTargetTypes: PickupTargetType[];
  pickupTargets: PickupTarget[];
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
