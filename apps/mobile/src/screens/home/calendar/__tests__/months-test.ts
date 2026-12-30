import type { Schedule } from '../../../../schedule/scheduleData';
import { createSchedule, createTimeline, parseDay } from '../../../../schedule/testing/sampleGame';
import { getMonthKey, listMonths, listMonthsInView } from '../months';

function listMonthKeys(schedules: Schedule[], today: string) {
  const lanes = [{ timeline: createTimeline(schedules, { today }), nickname: '게임', color: '#7094C4' }];
  return listMonths(lanes, parseDay(today)).map(getMonthKey);
}

describe('넘길 수 있는 달(design-rules.md 연·월 이동 시트)', () => {
  it('일정이 있는 첫 달부터 마지막 달까지, 해가 바뀌어도 이어짐', () => {
    expect(listMonthKeys([createSchedule('pickup', '2026-11-05 13:00', '2027-01-10 13:00')], '2026-12-15')).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
    ]);
  });

  it('일정이 지난 달에만 있어도 오늘이 있는 달 포함', () => {
    expect(listMonthKeys([createSchedule('event', '2026-11-05 13:00', '2026-11-10 13:00')], '2026-12-15')).toEqual([
      '2026-11',
      '2026-12',
    ]);
  });

  it('일정이 없으면 오늘이 있는 달만', () => {
    expect(listMonthKeys([], '2026-12-15')).toEqual(['2026-12']);
  });
});

describe('화면에 걸친 달(design-rules.md 달력: 달마다 4~6주)', () => {
  const months = [10, 11, 12].map((month) => ({ year: 2026, month }));

  it.each([
    ['멈춰 있으면 그 달만', 1, [11]],
    ['멈춘 위치가 조금 어긋나도 그 달만', 1.001, [11]],
    ['넘기는 중이면 두 달', 1.3, [11, 12]],
    ['첫 달에서 더 당기면 첫 달만', -0.2, [10]],
    ['마지막 달에서 더 당기면 마지막 달만', 2.2, [12]],
  ])('%s', (_, position, expected) => {
    expect(listMonthsInView(months, position).map(({ month }) => month)).toEqual(expected);
  });
});
