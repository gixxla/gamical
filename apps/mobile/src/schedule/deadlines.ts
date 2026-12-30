import type { CalendarDay } from './calendarDay';
import { ITEM_KIND_ORDER, type GameTimeline, type TimelineItem } from './gameTimeline';

// 한 게임의 마감 묶음. 달력의 끝 칸(endDay)이 같은 일정들이며, 카운트다운은 일정마다 자기 endTimestamp로 계산.
// endTimestamp는 묶음에서 가장 이른 종료 시각. 종료일이 없으면 endDay와 endTimestamp 모두 null
interface Deadline {
  gameId: string;
  endDay: CalendarDay | null;
  endTimestamp: number | null;
  items: TimelineItem[];
}

// 같은 시각에 끝나거나 시작하는 일정의 순서. 픽업끼리는 캐릭터가 먼저이고, 0이면 데이터에 적힌 공지 순서(design-rules.md 역 표지 카드)
function compareItems(a: TimelineItem, b: TimelineItem) {
  return (
    ITEM_KIND_ORDER.indexOf(a.kind) - ITEM_KIND_ORDER.indexOf(b.kind) ||
    Number(b.isCharacterPickup) - Number(a.isCharacterPickup)
  );
}

function isOngoing({ startTimestamp, endTimestamp }: TimelineItem, now: number) {
  return startTimestamp <= now && (endTimestamp === null || endTimestamp > now);
}

export function isUpcoming({ startTimestamp }: TimelineItem, now: number) {
  return startTimestamp > now;
}

// 다음 버전 시작이 공지됐어도 endAt이 없으면 카운트다운을 표시하지 않으므로 종료일 없음으로 취급
export function getAnnouncedEndTimestamp({ schedule, endTimestamp }: TimelineItem) {
  return schedule.endAt === null ? null : endTimestamp;
}

export function findDeadline(timeline: GameTimeline, now: number): Deadline {
  const { gameId } = timeline;
  const ongoing = timeline.items.filter((item) => isOngoing(item, now)).sort(compareItems);
  const dated = ongoing
    .flatMap((item) => {
      const endTimestamp = getAnnouncedEndTimestamp(item);
      return endTimestamp === null ? [] : [{ item, endTimestamp }];
    })
    .sort((a, b) => a.endTimestamp - b.endTimestamp);

  if (dated.length === 0) return { gameId, endDay: null, endTimestamp: null, items: ongoing };

  // 끝난 일정은 이미 빠졌으므로, 묶음의 일정이 모두 끝나야 다음 묶음으로 넘어감(design-rules.md 역 표지 카드)
  const [{ endTimestamp, item: first }] = dated;
  const items = dated.map(({ item }) => item).filter(({ endDay }) => endDay === first.endDay);
  return { gameId, endDay: first.endDay, endTimestamp, items };
}

// 시작 칸이 가장 빠른 날의 예정 일정. 진행 중인 일정이 없을 때 카드에 표시(design-rules.md 역 표지 카드)
export function findNextItems({ items }: GameTimeline, now: number): TimelineItem[] {
  const upcoming = items
    .filter((item) => isUpcoming(item, now))
    .sort((a, b) => a.startTimestamp - b.startTimestamp || compareItems(a, b));
  return upcoming.filter(({ startDay }) => startDay === upcoming[0].startDay);
}

// 종료일이 있는 게임 → 종료일 없는 일정만 있는 게임 → 진행 중인 일정이 없는 게임
function getDeadlineGroup({ endTimestamp, items }: Deadline) {
  if (endTimestamp !== null) return 0;
  return items.length > 0 ? 1 : 2;
}

// timelines는 사용자가 정한 우선순위 순. sort는 같은 값의 순서를 유지하므로 마감이 같으면 우선순위 순(design-rules.md 게임 전환)
export function sortByDeadline(timelines: GameTimeline[], now: number): Deadline[] {
  return timelines
    .map((timeline) => findDeadline(timeline, now))
    .sort((a, b) => getDeadlineGroup(a) - getDeadlineGroup(b) || (a.endTimestamp ?? 0) - (b.endTimestamp ?? 0));
}
