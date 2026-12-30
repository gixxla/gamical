import { createSchedule, createTimeline, parseDay } from '../../../../schedule/testing/sampleGame';
import type { Lane } from '../lanes';
import { createMonthWeeks } from '../monthWeeks';

const lanes: Lane[] = [
  {
    timeline: createTimeline([createSchedule('version', '2026-11-05 12:00', '2026-12-17 07:00')]),
    nickname: '버전',
    color: '#7094C4',
  },
  { timeline: createTimeline([]), nickname: '빈 게임', color: '#D1939E' },
  {
    timeline: createTimeline([createSchedule('story', '2026-11-10 16:00', '2026-11-12 03:59')], { resetTime: '04:00' }),
    nickname: '스토리',
    color: '#5E8F93',
  },
];

function getWeeks(year: number, month: number, today = '2026-11-15') {
  return createMonthWeeks({ year, month, lanes, holidays: [], today: parseDay(today) });
}

describe('한 달의 주(design-rules.md 달력: 그 달의 날짜가 있는 주만)', () => {
  it.each([
    [2026, 2, 4],
    [2026, 11, 5],
    [2026, 5, 6],
  ])('%i년 %i월은 %i주', (year, month, weekCount) => {
    expect(getWeeks(year, month)).toHaveLength(weekCount);
  });

  it('일요일부터 토요일까지, 다른 달의 날짜로 채움', () => {
    const lastWeek = getWeeks(2026, 11)[4];
    expect(lastWeek.map(({ day }) => day)).toEqual([29, 30, 1, 2, 3, 4, 5]);
    expect(lastWeek.map(({ isOutside }) => isOutside)).toEqual([false, false, true, true, true, true, true]);
  });

  it('12월의 마지막 주는 다음 해로 이어짐', () => {
    expect(getWeeks(2026, 12)[4].at(-1)?.key).toBe('2027-01-02');
  });
});

it('휴일은 주말과 공휴일(design-rules.md 달력)', () => {
  const holidays = [{ date: '2026-12-25' }];
  const weeks = createMonthWeeks({ year: 2026, month: 12, lanes, holidays, today: parseDay('2026-11-15') });
  const christmasWeek = weeks[3];
  expect(christmasWeek.map(({ isOffday }) => isOffday)).toEqual([true, false, false, false, false, true, true]);
});

describe('오늘(design-rules.md 달력)', () => {
  function findTodayKeys(month: number, today: string) {
    return getWeeks(2026, month, today)
      .flat()
      .filter(({ isToday }) => isToday)
      .map(({ key }) => key);
  }

  it('오늘 칸은 하나', () => {
    expect(findTodayKeys(11, '2026-11-15')).toEqual(['2026-11-15']);
  });

  it('다른 달 칸으로 보이는 날에는 오늘 표시 없음', () => {
    expect(findTodayKeys(11, '2026-12-01')).toEqual([]);
    expect(findTodayKeys(12, '2026-12-01')).toEqual(['2026-12-01']);
  });
});

describe('레인(design-rules.md 레인)', () => {
  it('모든 날의 레인 개수·순서·색이 같음(BandLayer가 첫 날의 레인으로 한 주를 그림)', () => {
    const laneColors = lanes.map(({ color }) => color);
    const days = [1, 2, 11, 12].flatMap((month) => getWeeks(2026, month).flat());
    days.forEach((day) => expect(day.lanes.map(({ color }) => color)).toEqual(laneColors));
  });

  it('일정이 없는 게임도 자리 유지', () => {
    const cells = getWeeks(2026, 11)
      .flat()
      .map((day) => day.lanes[1]);
    expect(
      cells.every(
        ({ bandState, startKinds, endKinds }) => bandState === 'none' && startKinds.length + endKinds.length === 0,
      ),
    ).toBe(true);
  });

  it('다른 달의 날짜 칸에도 띠가 이어짐(design-rules.md 화면 가장자리)', () => {
    const lastDay = getWeeks(2026, 11)[4][6];
    expect(lastDay).toMatchObject({ key: '2026-12-05', isOutside: true });
    expect(lastDay.lanes[0].bandState).toBe('full');
  });
});
