import type { GameDay } from './gameDay';
import type { Period } from './periods';

export interface Band {
  startDay: GameDay;
  endDay: GameDay;
  hasFadeEnd: boolean;
}

// 끝을 모르는 띠는 오늘과 공지된 마지막 날짜 중 늦은 날에서 흐려짐
function findOpenEndDay(periods: Period[], today: GameDay) {
  return periods.reduce((latest, { startDay, endDay }) => Math.max(latest, startDay, endDay ?? startDay), today);
}

function toBand({ startDay, endDay, schedule }: Period, openEndDay: GameDay): Band {
  // 둥근 시작과 흐린 끝은 한 칸에 함께 그릴 수 없어 최소 두 칸
  if (endDay === null) return { startDay, endDay: Math.max(openEndDay, startDay + 1), hasFadeEnd: true };
  return { startDay, endDay, hasFadeEnd: schedule.isEstimated };
}

export function createBands(periods: Period[], today: GameDay): Band[] {
  const openEndDay = findOpenEndDay(periods, today);
  return periods.filter(({ isBand }) => isBand).map((period) => toBand(period, openEndDay));
}
