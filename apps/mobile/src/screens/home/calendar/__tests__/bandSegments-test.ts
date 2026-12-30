import { getBandFrame, mergeBandStates } from '../bandSegments';
import type { BandState } from '../calendarTypes';

const CELL_WIDTH = 50;

function getFrames(states: BandState[]) {
  return mergeBandStates(states).map((segment) => getBandFrame(segment, CELL_WIDTH));
}

describe('띠 합치기(design-rules.md 띠 칸 상태)', () => {
  it('이어지는 칸은 띠 하나', () => {
    expect(mergeBandStates(Array(7).fill('full'))).toEqual([
      { firstColumn: 0, columnCount: 7, hasRoundStart: false, hasRoundEnd: false, isFade: false },
    ]);
  });

  it('일~화, 수~토: 끝과 시작 사이 8px 간격(design-rules.md 버전이 바뀔 때)', () => {
    expect(getFrames(['full', 'full', 'end', 'start', 'full', 'full', 'full'])).toEqual([
      { left: 0, width: 146 },
      { left: 154, width: 196 },
    ]);
  });

  it('공백일에는 띠 없음, 하루짜리는 양쪽 둥근 끝', () => {
    const segments = mergeBandStates(['end', 'none', 'single', 'none', 'none', 'none', 'start']);
    expect(segments).toMatchObject([
      { firstColumn: 0, columnCount: 1, hasRoundStart: false, hasRoundEnd: true },
      { firstColumn: 2, columnCount: 1, hasRoundStart: true, hasRoundEnd: true },
      { firstColumn: 6, columnCount: 1, hasRoundStart: true, hasRoundEnd: false },
    ]);
  });

  it('흐려지는 끝은 별도 띠', () => {
    const segments = mergeBandStates(['full', 'full', 'fade-end', 'none', 'none', 'none', 'none']);
    expect(segments).toMatchObject([
      { firstColumn: 0, columnCount: 2, isFade: false },
      { firstColumn: 2, columnCount: 1, isFade: true, hasRoundEnd: false },
    ]);
  });
});
