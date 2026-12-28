import type { GameDay } from './gameDay';
import type { Period } from './periods';

export type Band = { startDay: GameDay; endDay: GameDay; isFade: boolean };

// 끝을 모르는 띠는 오늘과 공지된 마지막 날짜 중 늦은 날에서 흐려짐
function findOpenEndDay(periods: Period[], today: GameDay) {
  return periods.reduce((latest, { startDay, endDay }) => Math.max(latest, startDay, endDay ?? startDay), today);
}

function toBand({ startDay, endDay, schedule }: Period, openEndDay: GameDay): Band {
  // 둥근 시작과 흐린 끝은 한 칸에 함께 그릴 수 없어 최소 두 칸
  if (endDay === null) return { startDay, endDay: Math.max(openEndDay, startDay + 1), isFade: true };
  return { startDay, endDay, isFade: schedule.isEstimated };
}

function mergePair(a: Band, b: Band): Band {
  const startDay = Math.min(a.startDay, b.startDay);
  if (a.endDay === b.endDay) return { startDay, endDay: a.endDay, isFade: a.isFade && b.isFade };
  const later = a.endDay > b.endDay ? a : b;
  return { startDay, endDay: later.endDay, isFade: later.isFade };
}

// 기간이 겹치는 기준 이벤트는 띠 하나(design-rules.md 기준이 되는 기간). 버전은 끝을 당겨 두어 겹치지 않음
function mergeOverlaps(bands: Band[]): Band[] {
  const merged: Band[] = [];
  for (const band of [...bands].sort((a, b) => a.startDay - b.startDay)) {
    const last = merged.at(-1);
    if (last !== undefined && band.startDay <= last.endDay) merged[merged.length - 1] = mergePair(last, band);
    else merged.push(band);
  }
  return merged;
}

export function createBands(periods: Period[], today: GameDay): Band[] {
  const openEndDay = findOpenEndDay(periods, today);
  return mergeOverlaps(periods.filter(({ isBand }) => isBand).map((period) => toBand(period, openEndDay)));
}
