import { endGameDay } from './gameDay';
import type { GameTimeline, TimelineItem } from './gameTimeline';

// 한 게임에서 가장 빨리 끝나는 게임일의 일정들. endTime은 그중 가장 이른 종료 시각이고 종료일이 없으면 null
export type Deadline = { gameId: string; endTime: number | null; items: TimelineItem[] };

function isOngoing({ startTime, endTime }: TimelineItem, now: number) {
  return startTime <= now && (endTime === null || endTime > now);
}

// 다음 버전 시작이 공지됐어도 endAt이 없으면 "다음 업데이트 전"으로 표시하므로 종료일 없음으로 취급
const announcedEnd = ({ schedule, endTime }: TimelineItem) => (schedule.endAt === null ? null : endTime);

export function findDeadline({ gameId, resetTime, items }: GameTimeline, now: number): Deadline {
  const ongoing = items.filter((item) => isOngoing(item, now));
  const dated = ongoing
    .flatMap((item) => {
      const endTime = announcedEnd(item);
      return endTime === null ? [] : [{ item, endTime }];
    })
    .sort((a, b) => a.endTime - b.endTime);

  if (dated.length === 0) return { gameId, endTime: null, items: ongoing };

  // 띠를 당긴 칸(endDay)이 아니라 실제 종료 게임일로 묶음
  const [{ endTime }] = dated;
  const firstDay = endGameDay(endTime, resetTime);
  const sameDay = dated.filter((entry) => endGameDay(entry.endTime, resetTime) === firstDay);
  return { gameId, endTime, items: sameDay.map(({ item }) => item) };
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
