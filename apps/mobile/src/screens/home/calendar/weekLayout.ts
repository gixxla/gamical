import type { BandState, DayCell } from './calendarTypes';
import { capsulePath, circlePath, markerPath } from './markerPaths';

// 띠 두께와 버전 사이 간격(양쪽 2 + 2)만 design-rules.md의 값. 나머지 크기는 달력 본 구현에서 정할 임시 값
export const BAND_HEIGHT = 10;
export const LANE_HEIGHT = 16;
const BAND_INSET = 2;
const CAPSULE_HEIGHT = 14;
const CAPSULE_PADDING = 5.5;
export const CAPSULE_BORDER = 1.5;
const MARKER_SIZE = 8;
const MARKER_GAP = 2;

export type BandSegment = {
  key: string;
  color: string;
  left: number;
  top: number;
  width: number;
  isStart: boolean;
  isEnd: boolean;
  isFade: boolean;
};

export type LaneMarkers = { color: string; capsules: string; shapes: string };

export type WeekLayout = {
  bands: BandSegment[];
  startShapes: string;
  lanes: LaneMarkers[];
};

const isStartState = (band: BandState) => band === 'start' || band === 'single';
const isEndState = (band: BandState) => band === 'end' || band === 'single';

function layoutBands(week: DayCell[], lane: number, cellWidth: number): BandSegment[] {
  const segments: BandSegment[] = [];
  let open: BandSegment | null = null;

  week.forEach((day, column) => {
    const { band, color } = day.lanes[lane];
    if (band === 'none') {
      open = null;
      return;
    }
    const isFade = band === 'fade-end';
    if (open === null || isStartState(band) || isFade) {
      const inset = isStartState(band) ? BAND_INSET : 0;
      open = {
        key: `${lane}-${column}`,
        color,
        left: column * cellWidth + inset,
        top: lane * LANE_HEIGHT + (LANE_HEIGHT - BAND_HEIGHT) / 2,
        width: -inset,
        isStart: isStartState(band),
        isEnd: false,
        isFade,
      };
      segments.push(open);
    }
    open.width += cellWidth;
    if (isEndState(band)) {
      open.width -= BAND_INSET;
      open.isEnd = true;
    }
    if (isEndState(band) || isFade) open = null;
  });

  return segments;
}

const rowWidth = (count: number) => (count === 0 ? 0 : count * MARKER_SIZE + (count - 1) * MARKER_GAP);

export function layoutWeek(week: DayCell[], cellWidth: number): WeekLayout {
  const bands: BandSegment[] = [];
  const lanes: LaneMarkers[] = [];
  let startShapes = '';

  week[0].lanes.forEach(({ color }, lane) => {
    bands.push(...layoutBands(week, lane, cellWidth));

    const centerY = lane * LANE_HEIGHT + LANE_HEIGHT / 2;
    const markerTop = centerY - MARKER_SIZE / 2;
    let capsules = '';
    let shapes = '';

    week.forEach((day, column) => {
      const { starts, ends, hasMultipleEnds } = day.lanes[lane];
      const startsWidth = rowWidth(starts.length);
      const capsuleWidth = ends.length === 0 ? 0 : rowWidth(ends.length) + CAPSULE_PADDING * 2;
      const gap = startsWidth > 0 && capsuleWidth > 0 ? MARKER_GAP : 0;
      const left = (column + 0.5) * cellWidth - (startsWidth + gap + capsuleWidth) / 2;

      starts.forEach((kind, index) => {
        startShapes += markerPath(kind, left + index * (MARKER_SIZE + MARKER_GAP), markerTop, MARKER_SIZE);
      });
      if (capsuleWidth === 0) return;

      const capsuleLeft = left + startsWidth + gap;
      const top = centerY - CAPSULE_HEIGHT / 2;
      capsules += capsulePath(
        capsuleLeft + CAPSULE_BORDER / 2,
        top + CAPSULE_BORDER / 2,
        capsuleWidth - CAPSULE_BORDER,
        CAPSULE_HEIGHT - CAPSULE_BORDER,
      );
      ends.forEach((kind, index) => {
        const markerLeft = capsuleLeft + CAPSULE_PADDING + index * (MARKER_SIZE + MARKER_GAP);
        shapes += markerPath(kind, markerLeft, markerTop, MARKER_SIZE);
      });
      if (hasMultipleEnds) shapes += circlePath(capsuleLeft + capsuleWidth - 5, top + 4, 1.5);
    });

    if (capsules) lanes.push({ color, capsules, shapes });
  });

  return { bands, startShapes, lanes };
}
