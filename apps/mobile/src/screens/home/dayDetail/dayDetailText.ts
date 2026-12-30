import { calendarDayToDate, timestampToKstDateTime, type CalendarDay } from '../../../schedule/calendarDay';
import { formatDate, formatTime } from '../../../schedule/dateText';
import { getAnnouncedEndTimestamp } from '../../../schedule/deadlines';
import type { TimelineItem } from '../../../schedule/gameTimeline';
import type { PeriodTarget } from '../../../schedule/periods';

// 일정 오른쪽의 두 줄. 예: 03:00 / 11/6(금) 종료
interface TimeText {
  time: string;
  label: string;
}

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

// 달력 칸과 실제 날짜가 다를 때만 아래 줄에 날짜를 함께 표시(design-rules.md 실제 날짜 표기)
function createTimeText(timestamp: number, day: CalendarDay, label: string): TimeText {
  const isSameDate = timestampToKstDateTime(timestamp).key === calendarDayToDate(day).key;
  return { time: formatTime(timestamp), label: isSameDate ? label : `${formatDate(timestamp)} ${label}` };
}

export function createStartTimeText({ startTimestamp, startDay }: TimelineItem) {
  return createTimeText(startTimestamp, startDay, '시작');
}

// 종료일이 없는 일정은 다음 버전 시작 칸에 표시되지만 정확한 종료 시각은 공지되지 않음
export function createEndTimeText(item: TimelineItem): TimeText {
  const endTimestamp = getAnnouncedEndTimestamp(item);
  if (endTimestamp === null || item.endDay === null) return { time: '업데이트 전', label: '종료' };
  return createTimeText(endTimestamp, item.endDay, '종료');
}
