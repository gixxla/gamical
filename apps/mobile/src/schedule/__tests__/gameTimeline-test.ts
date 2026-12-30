import type { Schedule } from '../scheduleData';
import { createSchedule, createTimeline, formatDay } from '../testing/sampleGame';

function getItemEnds(schedules: Schedule[]) {
  return createTimeline(schedules).items.map(({ schedule: { name }, endDay }) => [name, formatDay(endDay)]);
}

describe('일정의 끝 칸(design-rules.md 버전이 바뀔 때)', () => {
  const versions = [
    createSchedule('version', '2026-11-11 12:00', '2026-12-23 07:00'),
    createSchedule('version', '2026-12-23 12:00', '2027-02-03 07:00'),
  ];

  it('문서의 예: 버전과 함께 12/23 07:00에 끝나는 일정은 12/22 칸. 실제 종료 시각은 그대로', () => {
    const cycle = createSchedule('cycle', '2026-11-11 12:00', '2026-12-23 07:00');
    const [item] = createTimeline([...versions, cycle]).items;
    expect(formatDay(item.endDay)).toBe('2026-12-22');
    expect(item.schedule.endAt).toBe('2026-12-23T07:00+09:00');
  });

  // 이전 버전이 리셋 전에 끝나 띠를 당기지 않는 경우에도 일정의 끝 칸은 같아야 함
  it.each(['2027-05-18 04:00', '2027-05-18 07:00'])(
    '새 버전이 5/18 12:00에 시작하면 그 전에 끝나는 일정은 모두 5/17 칸(이전 버전 종료 %s)',
    (versionEnd) => {
      const ends = ['2027-05-18 01:00', '2027-05-18 04:00', '2027-05-18 07:00'];
      const events = ends.map((end) => createSchedule('event', '2027-05-01 12:00', end, end));
      const changing = [
        createSchedule('version', '2027-04-06 12:00', versionEnd),
        createSchedule('version', '2027-05-18 12:00', '2027-06-29 07:00'),
      ];
      expect(getItemEnds([...changing, ...events])).toEqual(ends.map((end) => [end, '2027-05-17']));
    },
  );

  it('새 버전이 시작된 뒤에 끝나는 일정은 당기지 않음', () => {
    const event = createSchedule('event', '2026-12-01 12:00', '2026-12-23 22:00');
    expect(getItemEnds([...versions, event])).toEqual([['event', '2026-12-23']]);
  });

  it('버전 교체가 없는 날에 끝나는 일정은 당기지 않음', () => {
    const pickup = createSchedule('pickup', '2026-11-11 12:00', '2026-12-02 15:00');
    expect(getItemEnds([...versions, pickup])).toEqual([['pickup', '2026-12-02']]);
  });
});

describe('종료일이 없는 일정(design-rules.md 종료가 확정되지 않았을 때)', () => {
  const version = createSchedule('version', '2026-11-05 12:00', null);
  const cycle = createSchedule('cycle', '2026-11-20 12:00', null);

  it('다음 버전 공지 전에는 끝 칸 없음', () => {
    expect(getItemEnds([version, cycle])).toEqual([['cycle', null]]);
  });

  it('다음 버전이 공지되면 이전 띠의 마지막 칸', () => {
    expect(getItemEnds([version, cycle, createSchedule('version', '2026-12-17 12:00', null)])).toEqual([
      ['cycle', '2026-12-16'],
    ]);
  });
});

it('버전 자체는 항목에서 제외(design-rules.md 역 표지 카드, 날짜 상세 목록)', () => {
  expect(getItemEnds([createSchedule('version', '2026-11-05 12:00', null)])).toEqual([]);
});
