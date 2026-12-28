import type { GameDay } from './gameDay';
import type { GameTimeline, ItemKind, TimelineItem } from './gameTimeline';

// 한 게임의 마감 묶음. 달력의 끝 칸(endDay)이 같은 일정들이며, 카운트다운은 일정마다 자기 endTime으로 계산.
// endTime은 묶음에서 가장 이른 종료 시각. 종료일이 없으면 endDay와 endTime 모두 null
export type Deadline = { gameId: string; endDay: GameDay | null; endTime: number | null; items: TimelineItem[] };

// 같은 시각에 끝나는 일정을 넘기는 순서(design-rules.md 역 표지 카드)
const KIND_ORDER: ItemKind[] = ['pickup', 'event', 'cycle'];
const kindRank = ({ kind }: TimelineItem) => KIND_ORDER.indexOf(kind);

function isOngoing({ startTime, endTime }: TimelineItem, now: number) {
  return startTime <= now && (endTime === null || endTime > now);
}

// 다음 버전 시작이 공지됐어도 endAt이 없으면 "미정"으로 표시하므로 종료일 없음으로 취급
const announcedEnd = ({ schedule, endTime }: TimelineItem) => (schedule.endAt === null ? null : endTime);

export function findDeadline(timeline: GameTimeline, now: number): Deadline {
  const { gameId } = timeline;
  const ongoing = timeline.items.filter((item) => isOngoing(item, now)).sort((a, b) => kindRank(a) - kindRank(b));
  const dated = ongoing
    .flatMap((item) => {
      const endTime = announcedEnd(item);
      return endTime === null ? [] : [{ item, endTime }];
    })
    .sort((a, b) => a.endTime - b.endTime);

  if (dated.length === 0) return { gameId, endDay: null, endTime: null, items: ongoing };

  // 끝난 일정은 이미 빠졌으므로, 묶음의 일정이 모두 끝나야 다음 묶음으로 넘어감(design-rules.md 역 표지 카드)
  const [{ endTime, item: first }] = dated;
  const items = dated.map(({ item }) => item).filter(({ endDay }) => endDay === first.endDay);
  return { gameId, endDay: first.endDay, endTime, items };
}

// 종료일이 있는 게임 → 종료일 없는 일정만 있는 게임 → 진행 중인 일정이 없는 게임
function deadlineGroup({ endTime, items }: Deadline) {
  if (endTime !== null) return 0;
  return items.length > 0 ? 1 : 2;
}

// timelines는 사용자가 정한 우선순위 순. sort는 같은 값의 순서를 유지하므로 마감이 같으면 우선순위 순(design-rules.md 게임 전환)
export function sortByDeadline(timelines: GameTimeline[], now: number): Deadline[] {
  return timelines
    .map((timeline) => findDeadline(timeline, now))
    .sort((a, b) => deadlineGroup(a) - deadlineGroup(b) || (a.endTime ?? 0) - (b.endTime ?? 0));
}
