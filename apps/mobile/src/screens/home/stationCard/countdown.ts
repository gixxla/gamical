import type { CalendarDay } from '../../../schedule/calendarDay';
import { getAnnouncedEndTimestamp, isUpcoming } from '../../../schedule/deadlines';
import type { TimelineItem } from '../../../schedule/gameTimeline';

// urgent는 24시간 미만, soon은 24~72시간, later는 72시간 이상, undecided는 종료일 없음
type CountdownStage = 'urgent' | 'soon' | 'later' | 'undecided';

export interface Countdown {
  text: string;
  stage: CountdownStage;
}

const MS_PER_SECOND = 1000;
const MS_PER_HOUR = 60 * 60 * MS_PER_SECOND;

function formatRemainingTime(remainingMs: number) {
  const totalSeconds = Math.floor(remainingMs / MS_PER_SECOND);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':');
}

// 단계는 design-rules.md 카운트다운 단계. 예정 일정은 마감과 헷갈리지 않게 표시하지 않음(design-rules.md 역 표지 카드)
export function getCountdown(item: TimelineItem, today: CalendarDay, now: number): Countdown | null {
  if (isUpcoming(item, now)) return null;
  const endTimestamp = getAnnouncedEndTimestamp(item);
  if (endTimestamp === null || item.endDay === null) return { text: '미정', stage: 'undecided' };

  const remainingMs = endTimestamp - now;
  if (remainingMs >= 72 * MS_PER_HOUR) return { text: `D-${item.endDay - today}`, stage: 'later' };
  return { text: formatRemainingTime(remainingMs), stage: remainingMs < 24 * MS_PER_HOUR ? 'urgent' : 'soon' };
}
