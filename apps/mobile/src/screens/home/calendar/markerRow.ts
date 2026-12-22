import { END_MARKER_GAP, END_TO_START_GAP, START_MARKER_GAP } from './calendarMetrics';
import type { LaneCell, MarkerKind } from './calendarTypes';
import { MARKER_SHAPES } from './markerShapes';

export type PlacedMarker = { kind: MarkerKind; x: number };

// 왼쪽부터 차례로 놓고, 다음 묶음이 시작할 수 있는 위치(right)를 함께 반환
function placeRow(kinds: MarkerKind[], left: number, gap: number) {
  let right = left;
  const markers = kinds.map((kind, index): PlacedMarker => {
    const x = index === 0 ? left : right + gap;
    right = x + MARKER_SHAPES[kind].width;
    return { kind, x };
  });
  return { markers, right };
}

// 끝 마커를 앞에, 시작 마커를 뒤에 놓음. 폭은 테두리를 뺀 도형 기준이라 도형이 칸 가운데에 옴
export function placeDayMarkers({ starts, ends }: Pick<LaneCell, 'starts' | 'ends'>) {
  const endRow = placeRow(ends, 0, END_MARKER_GAP);
  const startLeft = ends.length > 0 ? endRow.right + END_TO_START_GAP : 0;
  const startRow = placeRow(starts, startLeft, START_MARKER_GAP);
  return {
    ends: endRow.markers,
    starts: startRow.markers,
    width: starts.length > 0 ? startRow.right : endRow.right,
  };
}
