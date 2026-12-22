import type { BandState, DayCell } from '../calendarTypes';
import { layoutWeek } from '../weekLayout';

const COLOR = '#CE615E';

function weekOf(bands: BandState[]): DayCell[] {
  return bands.map((band, index) => ({
    key: String(index),
    day: index + 1,
    isOutside: false,
    isOffday: false,
    lanes: [{ color: COLOR, band, starts: [], ends: [], hasMultipleEnds: false }],
  }));
}

function bandsOf(states: BandState[]) {
  return layoutWeek(weekOf(states), 50).bands.map(({ left, width, isStart, isEnd, isFade }) => ({
    left,
    width,
    isStart,
    isEnd,
    isFade,
  }));
}

describe('띠 묶기(design-rules.md 띠 칸 상태)', () => {
  it('이어지는 칸은 띠 하나', () => {
    expect(bandsOf(Array(7).fill('full'))).toEqual([
      { left: 0, width: 350, isStart: false, isEnd: false, isFade: false },
    ]);
  });

  it('버전이 바뀌면 끝과 시작 사이 4px 간격(design-rules.md 버전이 바뀔 때)', () => {
    const [first, second] = bandsOf(['full', 'full', 'end', 'start', 'full', 'full', 'full']);
    expect(first).toMatchObject({ left: 0, width: 148, isEnd: true });
    expect(second).toMatchObject({ left: 152, width: 198, isStart: true });
  });

  it('공백일에는 띠 없음, 하루짜리는 양쪽 둥근 끝', () => {
    expect(bandsOf(['end', 'none', 'single', 'none', 'none', 'none', 'start'])).toEqual([
      { left: 0, width: 48, isStart: false, isEnd: true, isFade: false },
      { left: 102, width: 46, isStart: true, isEnd: true, isFade: false },
      { left: 302, width: 48, isStart: true, isEnd: false, isFade: false },
    ]);
  });

  it('흐려지는 끝은 별도 띠', () => {
    const bands = bandsOf(['full', 'full', 'fade-end', 'none', 'none', 'none', 'none']);
    expect(bands.map(({ left, width, isFade }) => [left, width, isFade])).toEqual([
      [0, 100, false],
      [100, 50, true],
    ]);
  });
});
