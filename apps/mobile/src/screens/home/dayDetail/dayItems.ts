import type { CalendarDay } from '../../../schedule/calendarDay';
import { compareItems, type TimelineItem } from '../../../schedule/gameTimeline';
import type { Lane } from '../calendar/lanes';

// 하루에 함께 끝나거나 함께 시작하는 한 게임의 일정들
export interface DayItemGroup {
  gameId: string;
  nickname: string;
  color: string;
  items: TimelineItem[];
}

// 일정이 없는 게임은 빼고, 게임 순서는 레인 순서(design-rules.md 날짜 상세 목록)
function groupByGame(lanes: Lane[], selectItems: (items: TimelineItem[]) => TimelineItem[]): DayItemGroup[] {
  return lanes
    .map(({ timeline, nickname, color }) => ({
      gameId: timeline.gameId,
      nickname,
      color,
      items: selectItems(timeline.items),
    }))
    .filter(({ items }) => items.length > 0);
}

// 달력에 끝 마커가 있는 칸 기준. 실제 종료 날짜는 다를 수 있음(design-rules.md 버전이 바뀔 때)
export function findEndingItems(lanes: Lane[], day: CalendarDay): DayItemGroup[] {
  return groupByGame(lanes, (items) =>
    items
      .filter(({ endDay }) => endDay === day)
      .sort((a, b) => (a.endTimestamp ?? 0) - (b.endTimestamp ?? 0) || compareItems(a, b)),
  );
}

export function findStartingItems(lanes: Lane[], day: CalendarDay): DayItemGroup[] {
  return groupByGame(lanes, (items) =>
    items
      .filter(({ startDay }) => startDay === day)
      .sort((a, b) => a.startTimestamp - b.startTimestamp || compareItems(a, b)),
  );
}
