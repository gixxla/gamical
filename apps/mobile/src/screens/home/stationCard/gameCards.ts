import { findNextItems, sortByDeadline } from '../../../schedule/deadlines';
import type { TimelineItem } from '../../../schedule/gameTimeline';
import type { Lane } from '../calendar/lanes';

// 게임 하나의 카드 내용. items는 좌우로 넘겨 보는 일정이며, 진행 중인 일정이 없으면 예정 일정
export interface GameCard {
  gameId: string;
  nickname: string;
  color: string;
  items: TimelineItem[];
}

// 게임 전환 팝업의 순서. 첫 카드가 처음 보여줄 게임(design-rules.md 역 표지 카드, 게임 전환)
export function createGameCards(lanes: Lane[], now: number): GameCard[] {
  const timelines = lanes.map(({ timeline }) => timeline);
  return sortByDeadline(timelines, now).flatMap(({ gameId, items }) =>
    lanes
      .filter(({ timeline }) => timeline.gameId === gameId)
      .map(({ timeline, nickname, color }) => ({
        gameId,
        nickname,
        color,
        items: items.length > 0 ? items : findNextItems(timeline, now),
      })),
  );
}
