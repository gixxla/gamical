import { calendarDayToDate, type CalendarDay } from '../../../schedule/calendarDay';
import { formatDateTime } from '../../../schedule/dateText';
import { getAnnouncedEndTimestamp, isUpcoming } from '../../../schedule/deadlines';
import type { ItemKind, TimelineItem } from '../../../schedule/gameTimeline';

const KIND_LABELS: Record<ItemKind, string> = { pickup: '픽업', event: '이벤트', cycle: '주기 콘텐츠' };

function formatDay(calendarDay: CalendarDay) {
  const { month, day } = calendarDayToDate(calendarDay);
  return `${month}/${day}`;
}

function formatPeriod(item: TimelineItem, now: number) {
  if (isUpcoming(item, now)) return `${formatDateTime(item.startTimestamp)} 시작`;
  const endTimestamp = getAnnouncedEndTimestamp(item);
  return endTimestamp === null ? '다음 업데이트 전 종료' : `${formatDateTime(endTimestamp)} 종료`;
}

// 카드의 부제. 달력 칸이 아니라 실제 날짜와 시각
export function formatSubtitle(item: TimelineItem, now: number) {
  return `${KIND_LABELS[item.kind]} · ${formatPeriod(item, now)}`;
}

function formatGroupDay(item: TimelineItem, now: number) {
  if (isUpcoming(item, now)) return `${formatDay(item.startDay)} 시작`;
  if (getAnnouncedEndTimestamp(item) === null || item.endDay === null) return '다음 업데이트 전 종료';
  return `${formatDay(item.endDay)} 종료`;
}

// 게임 전환 팝업의 "11/5 종료 · 5개". 날짜는 달력 칸 기준이고 묶음 안에서 모두 같음
export function formatGroupSummary(items: TimelineItem[], now: number) {
  if (items.length === 0) return '예정된 일정 없음';
  return `${formatGroupDay(items[0], now)} · ${items.length}개`;
}
