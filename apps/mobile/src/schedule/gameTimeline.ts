import { createBands, type Band } from './bands';
import type { GameDay } from './gameDay';
import { createPeriods, type Period } from './periods';
import type { Game, GameBundle, ScheduleKind } from './scheduleData';

export type ItemKind = Exclude<ScheduleKind, 'version'>;
export type TimelineItem = Period & { kind: ItemKind };

// 게임 하나의 계산 결과. 달력, 역 표지 카드, 상세 목록이 함께 사용
export type GameTimeline = { gameId: string; resetTime: string; bands: Band[]; items: TimelineItem[] };

// 버전 자체는 띠로만 표시하고 마커·카드·목록에서 제외(design-rules.md 역 표지 카드, 날짜 상세 목록)
const isItem = (period: Period): period is TimelineItem => period.kind !== 'version';

export function createGameTimeline(game: Game, bundle: GameBundle, today: GameDay): GameTimeline {
  const periods = createPeriods(bundle, game.resetTime);
  return {
    gameId: game.id,
    resetTime: game.resetTime,
    bands: createBands(periods, today),
    items: periods.filter(isItem),
  };
}
