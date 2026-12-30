import { getMonthHeight } from '../calendarMetrics';
import { getBlankHeight, getCalendarHeight } from '../monthSlide';

const LANE_COUNT = 4;

describe('달마다 다른 주 수(design-rules.md 달력: 달마다 4~6주)', () => {
  it.each([
    ['6주인 달은 빈칸 없음', { year: 2027, month: 1 }, 6],
    ['5주인 달은 한 주만큼', { year: 2026, month: 12 }, 5],
    ['4주인 달은 두 주만큼', { year: 2026, month: 2 }, 4],
  ])('%s', (_, month, weekCount) => {
    expect(getBlankHeight(month, LANE_COUNT)).toBe(
      getCalendarHeight(LANE_COUNT) - getMonthHeight(weekCount, LANE_COUNT),
    );
  });
});
