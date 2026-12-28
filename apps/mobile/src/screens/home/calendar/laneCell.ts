import type { Band } from '../../../schedule/bands';
import type { GameDay } from '../../../schedule/gameDay';
import type { GameTimeline } from '../../../schedule/gameTimeline';
import type { BandState, LaneCell, MarkerKind } from './calendarTypes';

// design-rules.md 순서(괄호 규칙)
const START_ORDER: MarkerKind[] = ['pickup', 'event', 'cycle'];
const END_ORDER: MarkerKind[] = ['cycle', 'event', 'pickup'];

export function bandStateOn(bands: Band[], day: GameDay): BandState {
  const band = bands.find(({ startDay, endDay }) => startDay <= day && day <= endDay);
  if (band === undefined) return 'none';

  const isStart = band.startDay === day;
  const isEnd = band.endDay === day;
  if (isEnd && band.isFade) return 'fade-end';
  if (isStart && isEnd) return 'single';
  if (isStart) return 'start';
  return isEnd ? 'end' : 'full';
}

export function createLaneCell({ bands, items }: GameTimeline, color: string, day: GameDay): LaneCell {
  const startKinds = items.filter(({ startDay }) => startDay === day).map(({ kind }) => kind);
  const endKinds = items.filter(({ endDay }) => endDay === day).map(({ kind }) => kind);
  const ends = END_ORDER.filter((kind) => endKinds.includes(kind));

  return {
    color,
    band: bandStateOn(bands, day),
    starts: START_ORDER.filter((kind) => startKinds.includes(kind)),
    ends,
    multipleEnds: ends.filter((kind) => endKinds.filter((endKind) => endKind === kind).length > 1),
  };
}
