import { BAND_END_INSET } from './calendarMetrics';
import type { BandState } from './calendarTypes';

export interface BandSegment {
  firstColumn: number;
  columnCount: number;
  hasRoundStart: boolean;
  hasRoundEnd: boolean;
  isFade: boolean;
}

function isBandStart(state: BandState) {
  return state === 'start' || state === 'single' || state === 'fade-end';
}

function isBandEnd(state: BandState) {
  return state === 'end' || state === 'single' || state === 'fade-end';
}

// 한 레인의 7일치 상태에서 이어진 칸을 띠 하나로 합침
export function mergeBandStates(states: BandState[]): BandSegment[] {
  const segments: BandSegment[] = [];
  let current: BandSegment | null = null;

  states.forEach((state, column) => {
    if (state === 'none') {
      current = null;
      return;
    }

    if (current === null || isBandStart(state)) {
      current = {
        firstColumn: column,
        columnCount: 0,
        hasRoundStart: state === 'start' || state === 'single',
        hasRoundEnd: false,
        isFade: state === 'fade-end',
      };
      segments.push(current);
    }

    current.columnCount += 1;

    if (isBandEnd(state)) {
      current.hasRoundEnd = state !== 'fade-end';
      current = null;
    }
  });

  return segments;
}

export function getBandFrame(segment: BandSegment, cellWidth: number) {
  const startInset = segment.hasRoundStart ? BAND_END_INSET : 0;
  const endInset = segment.hasRoundEnd ? BAND_END_INSET : 0;
  return {
    left: segment.firstColumn * cellWidth + startInset,
    width: segment.columnCount * cellWidth - startInset - endInset,
  };
}
