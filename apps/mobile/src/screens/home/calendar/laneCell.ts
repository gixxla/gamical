import type { Band } from '../../../schedule/bands';
import type { CalendarDay } from '../../../schedule/calendarDay';
import { ITEM_KIND_ORDER, type GameTimeline } from '../../../schedule/gameTimeline';

import type { BandState, LaneCell } from './calendarTypes';

const END_ORDER = [...ITEM_KIND_ORDER].reverse();

function getBandState(bands: Band[], day: CalendarDay): BandState {
  const band = bands.find(({ startDay, endDay }) => startDay <= day && day <= endDay);
  if (band === undefined) return 'none';

  const isStart = band.startDay === day;
  const isEnd = band.endDay === day;
  if (isEnd && band.hasFadeEnd) return 'fade-end';
  if (isStart && isEnd) return 'single';
  if (isStart) return 'start';
  return isEnd ? 'end' : 'full';
}

export function createLaneCell({ bands, items }: GameTimeline, color: string, day: CalendarDay): LaneCell {
  const starting = items.filter(({ startDay }) => startDay === day);
  const ending = items.filter(({ endDay }) => endDay === day);
  const endKinds = END_ORDER.filter((kind) => ending.some((item) => item.kind === kind));

  return {
    color,
    bandState: getBandState(bands, day),
    startKinds: ITEM_KIND_ORDER.filter((kind) => starting.some((item) => item.kind === kind)),
    endKinds,
    multipleEndKinds: endKinds.filter((kind) => ending.filter((item) => item.kind === kind).length > 1),
  };
}
