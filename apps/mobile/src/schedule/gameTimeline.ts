import { createBands, type Band } from './bands';
import type { CalendarDay } from './calendarDay';
import { createPeriods, type Period } from './periods';
import type { Game, GameBundle, ScheduleKind } from './scheduleData';

export type ItemKind = Exclude<ScheduleKind, 'version'>;

export interface TimelineItem extends Period {
  kind: ItemKind;
}

// 게임 하나의 계산 결과. 달력, 역 표지 카드, 상세 목록이 함께 사용
export interface GameTimeline {
  gameId: string;
  bands: Band[];
  items: TimelineItem[];
}

// 시작 마커와 역 표지 카드의 순서. 끝 마커는 반대 순서(design-rules.md 마커 규칙, 역 표지 카드)
export const ITEM_KIND_ORDER: readonly ItemKind[] = ['pickup', 'event', 'cycle'];

// 같은 시각에 끝나거나 시작하는 일정의 순서. 픽업끼리는 캐릭터가 먼저이고, 0이면 데이터에 적힌 공지 순서(design-rules.md 역 표지 카드)
export function compareItems(a: TimelineItem, b: TimelineItem) {
  return (
    ITEM_KIND_ORDER.indexOf(a.kind) - ITEM_KIND_ORDER.indexOf(b.kind) ||
    Number(b.isCharacterPickup) - Number(a.isCharacterPickup)
  );
}

// 버전 자체는 띠로만 표시하고 마커·카드·목록에서 제외(design-rules.md 역 표지 카드, 날짜 상세 목록)
function isTimelineItem(period: Period): period is TimelineItem {
  return period.kind !== 'version';
}

export function createGameTimeline(game: Game, bundle: GameBundle, today: CalendarDay): GameTimeline {
  const periods = createPeriods(bundle, game.resetTime);
  return {
    gameId: game.id,
    bands: createBands(periods, today),
    items: periods.filter(isTimelineItem),
  };
}
