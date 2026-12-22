import { placeDayMarkers } from '../markerRow';

describe('마커 배치(design-rules.md 마커 규칙)', () => {
  it('도형 사이 4px. 하트는 폭 9', () => {
    expect(placeDayMarkers({ starts: [], ends: ['cycle', 'event', 'pickup'] })).toEqual({
      ends: [
        { kind: 'cycle', x: 0 },
        { kind: 'event', x: 13 },
        { kind: 'pickup', x: 25 },
      ],
      starts: [],
      width: 33,
    });
  });

  it('같은 날 끝과 시작이 있으면 끝을 앞에 배치', () => {
    const { ends, starts } = placeDayMarkers({ starts: ['pickup'], ends: ['pickup'] });
    expect(ends[0].x).toBeLessThan(starts[0].x);
  });

  it('시작만 있으면 왼쪽 여백 없음', () => {
    expect(placeDayMarkers({ starts: ['pickup'], ends: [] }).width).toBe(8);
  });
});
