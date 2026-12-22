import { createMonth, createMonths } from '../fakeMonths';
import { summarizeFrames } from '../frameStats';

describe('가짜 달력 데이터(roadmap.md M1 달력 렌더링 확인)', () => {
  it('한 달 화면은 42칸 × 5레인', () => {
    const cells = createMonth(2026, 11, 'normal').weeks.flat();
    expect(cells).toHaveLength(42);
    expect(cells.every((cell) => cell.lanes.length === 5)).toBe(true);
    expect(cells[0]).toMatchObject({ day: 29, isOutside: true });
    expect(cells[2]).toMatchObject({ day: 1, isOutside: false });
  });

  it('가득: 모든 레인 칸에 띠와 마커가 있음', () => {
    const lanes = createMonths(24, 'heavy').flatMap((month) => month.weeks.flat().flatMap((cell) => cell.lanes));
    expect(lanes.every((lane) => lane.band !== 'none' && lane.starts.length + lane.ends.length === 3)).toBe(true);
  });

  it('보통: 마커가 있는 칸과 없는 칸이 섞임', () => {
    const lanes = createMonth(2026, 11, 'normal').weeks.flatMap((week) => week.flatMap((cell) => cell.lanes));
    const marked = lanes.filter((lane) => lane.starts.length + lane.ends.length > 0).length;
    expect(marked).toBeGreaterThan(20);
    expect(marked).toBeLessThan(105);
  });
});

it('프레임 간격 요약: 34ms를 넘는 간격만 느린 프레임', () => {
  expect(summarizeFrames([0, 16, 33, 133])).toEqual({ frames: 3, slowFrames: 1, longestGapMs: 100 });
});
