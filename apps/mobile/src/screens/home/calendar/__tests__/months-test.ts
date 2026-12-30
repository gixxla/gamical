import { dayOf, schedule, timelineOf } from '../../../../schedule/testing/sampleGame';
import { listMonths, monthKey } from '../months';

const monthKeys = (schedules: Parameters<typeof timelineOf>[0], today: string) =>
  listMonths([{ timeline: timelineOf(schedules, { today }), color: '#7094C4' }], dayOf(today)).map(monthKey);

describe('넘길 수 있는 달(design-rules.md 연·월 이동 시트)', () => {
  it('일정이 있는 첫 달부터 마지막 달까지, 해가 바뀌어도 이어짐', () => {
    expect(monthKeys([schedule('pickup', '2026-11-05 13:00', '2027-01-10 13:00')], '2026-12-15')).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
    ]);
  });

  it('일정이 지난 달에만 있어도 오늘이 있는 달 포함', () => {
    expect(monthKeys([schedule('event', '2026-11-05 13:00', '2026-11-10 13:00')], '2026-12-15')).toEqual([
      '2026-11',
      '2026-12',
    ]);
  });

  it('일정이 없으면 오늘이 있는 달만', () => {
    expect(monthKeys([], '2026-12-15')).toEqual(['2026-12']);
  });
});
