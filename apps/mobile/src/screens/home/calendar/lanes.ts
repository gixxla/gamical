import type { GameColor } from '@gamical/shared';

import type { CalendarDay } from '../../../schedule/calendarDay';
import { createGameTimeline, type GameTimeline } from '../../../schedule/gameTimeline';
import type { ScheduleData } from '../../../schedule/scheduleData';

// 배열 순서가 레인 순서(사용자가 정한 게임 우선순위)
export interface Lane {
  timeline: GameTimeline;
  nickname: string;
  color: string;
}

export interface GameSetting {
  gameId: string;
  nickname: string;
  color: GameColor;
}

// 지원 목록에서 빠진 게임은 레인을 만들지 않음(design-rules.md 빈 화면)
export function createLanes({ games, bundles }: ScheduleData, settings: GameSetting[], today: CalendarDay): Lane[] {
  return settings.flatMap(({ gameId, nickname, color }) => {
    const game = games.find(({ id }) => id === gameId);
    const bundle = bundles.find((candidate) => candidate.gameId === gameId);
    if (game === undefined || bundle === undefined) return [];
    return [{ timeline: createGameTimeline(game, bundle, today), nickname, color }];
  });
}
