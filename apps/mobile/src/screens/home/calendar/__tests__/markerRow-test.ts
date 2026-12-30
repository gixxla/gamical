import { placeDayMarkers } from '../markerRow';

describe('마커 배치(design-rules.md 마커 규칙)', () => {
  it('끝 마커끼리는 도형 사이 4px(하트는 폭 9)', () => {
    expect(placeDayMarkers({ startKinds: [], endKinds: ['cycle', 'event', 'pickup'] })).toEqual({
      endMarkers: [
        { kind: 'cycle', x: 0 },
        { kind: 'event', x: 13 },
        { kind: 'pickup', x: 25 },
      ],
      startMarkers: [],
      width: 33,
    });
  });

  it('시작 마커끼리는 도형 사이 3px', () => {
    expect(placeDayMarkers({ startKinds: ['pickup', 'event', 'cycle'], endKinds: [] })).toEqual({
      endMarkers: [],
      startMarkers: [
        { kind: 'pickup', x: 0 },
        { kind: 'event', x: 11 },
        { kind: 'cycle', x: 22 },
      ],
      width: 31,
    });
  });

  it('같은 날 끝과 시작이 있으면 끝이 앞, 두 묶음 사이는 6px', () => {
    expect(placeDayMarkers({ startKinds: ['pickup'], endKinds: ['pickup'] })).toEqual({
      endMarkers: [{ kind: 'pickup', x: 0 }],
      startMarkers: [{ kind: 'pickup', x: 14 }],
      width: 22,
    });
  });

  it('시작만 있으면 왼쪽 여백 없음', () => {
    expect(placeDayMarkers({ startKinds: ['pickup'], endKinds: [] }).width).toBe(8);
  });
});
