import type { CalendarDay } from './calendarDay';
import type { Period } from './periods';

export interface Band {
  startDay: CalendarDay;
  endDay: CalendarDay;
  hasFadeEnd: boolean;
}

// 끝을 모르는 띠는 오늘과 공지된 마지막 날짜 중 늦은 날에서 흐려짐
function findOpenEndDay(periods: Period[], today: CalendarDay) {
  return periods.reduce((latest, { startDay, endDay }) => Math.max(latest, startDay, endDay ?? startDay), today);
}

function createBand({ startDay, endDay, schedule }: Period, openEndDay: CalendarDay): Band {
  // 둥근 시작과 흐린 끝은 한 칸에 함께 그릴 수 없어 최소 두 칸
  if (endDay === null) return { startDay, endDay: Math.max(openEndDay, startDay + 1), hasFadeEnd: true };
  return { startDay, endDay, hasFadeEnd: schedule.isEstimated };
}

export function createBands(periods: Period[], today: CalendarDay): Band[] {
  const openEndDay = findOpenEndDay(periods, today);
  return periods.filter(({ isBand }) => isBand).map((period) => createBand(period, openEndDay));
}
