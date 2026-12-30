import { calendarDayToDate, timestampToKstDateTime, type CalendarDay } from '../../../schedule/calendarDay';
import { formatDateTime, formatTime } from '../../../schedule/dateText';
import { getAnnouncedEndTimestamp } from '../../../schedule/deadlines';
import type { TimelineItem } from '../../../schedule/gameTimeline';
import type { PeriodTarget } from '../../../schedule/periods';

// 예: 6성 전기 가드 「명하」
function formatTarget({ name, rarity, attributeNames }: PeriodTarget) {
  return [`${rarity}성`, ...attributeNames, `「${name}」`].join(' ');
}

// 게임별 공식 용어와 대상. 예: 재구축 헤드헌팅 #1 · 6성 물리 가드 「로시」
export function formatItemSubtitle({ schedule, typeName, pickupTargets }: TimelineItem) {
  const officialName = schedule.round === undefined ? typeName : `${typeName} #${schedule.round}`;
  if (pickupTargets.length === 0) return officialName;
  return `${officialName} · ${pickupTargets.map(formatTarget).join(', ')}`;
}

// 달력 칸과 실제 날짜가 다를 때만 날짜를 함께 표시(design-rules.md 실제 날짜 표기)
function formatTimeOnDay(timestamp: number, day: CalendarDay) {
  const isSameDate = timestampToKstDateTime(timestamp).key === calendarDayToDate(day).key;
  return isSameDate ? formatTime(timestamp) : formatDateTime(timestamp);
}

export function formatStartTime({ startTimestamp, startDay }: TimelineItem) {
  return formatTimeOnDay(startTimestamp, startDay);
}

// 종료일이 없는 일정은 다음 버전 시작 칸에 표시되지만 정확한 종료 시각은 공지되지 않음
export function formatEndTime(item: TimelineItem) {
  const endTimestamp = getAnnouncedEndTimestamp(item);
  if (endTimestamp === null || item.endDay === null) return '업데이트 전';
  return formatTimeOnDay(endTimestamp, item.endDay);
}
