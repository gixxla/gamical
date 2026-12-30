// 배포된 일정 데이터 중 앱이 쓰는 부분. 전체 형식은 erd.md 엔티티
export type ScheduleKind = 'pickup' | 'event' | 'cycle' | 'version';

export interface Game {
  id: string;
  resetTime: string;
}

export interface ScheduleType {
  id: string;
  kind: ScheduleKind;
  // 게임별 공식 용어(예: 캐릭터 이벤트 워프)
  name: string;
  isBand: boolean;
}

// character는 캐릭터·오퍼레이터, weapon은 광추·무기, outfit은 의상
type PickupTargetKind = 'character' | 'weapon' | 'outfit';

export interface PickupTargetType {
  id: string;
  kind: PickupTargetKind;
}

export interface Attribute {
  id: string;
  name: string;
}

export interface PickupTarget {
  id: string;
  pickupTargetTypeId: string;
  name: string;
  rarity: number;
  attributeIds: string[];
}

export interface Schedule {
  id: string;
  scheduleTypeId: string;
  name: string;
  startAt: string;
  // null이면 다음 버전 전까지
  endAt: string | null;
  isEstimated: boolean;
  // 복각 회차. 엔드필드 복각 픽업에만 있음
  round?: number;
  // 픽업에만 있음
  pickupTargetIds?: string[];
}

export interface GameBundle {
  gameId: string;
  scheduleTypes: ScheduleType[];
  pickupTargetTypes: PickupTargetType[];
  attributes: Attribute[];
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
