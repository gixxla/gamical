import type { Schedule } from '../scheduleData';
import { createSchedule, createTimeline, formatDay, markEstimated } from '../testing/sampleGame';

function getBands(schedules: Schedule[], today?: string) {
  return createTimeline(schedules, { today }).bands.map(({ startDay, endDay, hasFadeEnd }) => [
    formatDay(startDay),
    formatDay(endDay),
    hasFadeEnd ? 'fade' : 'round',
  ]);
}

describe('버전이 바뀔 때(design-rules.md 버전이 바뀔 때)', () => {
  const next = createSchedule('version', '2026-12-23 12:00', '2027-02-03 07:00');

  it('같은 칸에 바뀌면 이전 띠의 끝을 하루 앞으로', () => {
    expect(getBands([createSchedule('version', '2026-11-11 12:00', '2026-12-23 07:00'), next])).toEqual([
      ['2026-11-11', '2026-12-22', 'round'],
      ['2026-12-23', '2027-02-03', 'round'],
    ]);
  });

  it('리셋 전에 끝나 칸이 다르면 당기지 않음', () => {
    expect(getBands([createSchedule('version', '2026-11-11 12:00', '2026-12-23 04:00'), next])[0]).toEqual([
      '2026-11-11',
      '2026-12-22',
      'round',
    ]);
  });

  it('다음 버전이 없으면 실제로 끝나는 칸 그대로', () => {
    expect(getBands([createSchedule('version', '2026-11-11 12:00', '2026-12-23 07:00')])).toEqual([
      ['2026-11-11', '2026-12-23', 'round'],
    ]);
  });
});

describe('종료일이 없는 버전(design-rules.md 종료가 확정되지 않았을 때)', () => {
  const open = createSchedule('version', '2026-11-05 12:00', null);

  it('다음 버전이 공지되면 그 시작까지. 같은 칸이므로 하루 당겨 확정된 끝', () => {
    expect(getBands([open, createSchedule('version', '2026-12-17 12:00', null)], '2026-11-10')).toEqual([
      ['2026-11-05', '2026-12-16', 'round'],
      ['2026-12-17', '2026-12-18', 'fade'],
    ]);
  });

  it('공지된 마지막 날짜가 오늘보다 늦으면 그날에서 흐려짐', () => {
    const pickup = createSchedule('pickup', '2026-11-05 12:00', '2026-11-26 15:00');
    expect(getBands([open, pickup], '2026-11-10')).toEqual([['2026-11-05', '2026-11-26', 'fade']]);
  });

  it('공지된 날짜가 모두 지났으면 오늘에서 흐려짐', () => {
    const pickup = createSchedule('pickup', '2026-11-05 12:00', '2026-11-26 15:00');
    expect(getBands([open, pickup], '2026-12-01')).toEqual([['2026-11-05', '2026-12-01', 'fade']]);
  });

  it('시작 칸과 흐려지는 칸은 겹치지 않음', () => {
    expect(getBands([open], '2026-11-01')).toEqual([['2026-11-05', '2026-11-06', 'fade']]);
  });
});

describe('기준 이벤트 띠(design-rules.md 기준이 되는 기간)', () => {
  const first = createSchedule('story', '2026-11-05 16:00', '2026-11-12 03:59');

  it('이벤트마다 띠 하나. 빈 날에는 띠 없음', () => {
    expect(getBands([first, createSchedule('story', '2026-11-14 16:00', '2026-11-20 03:59')])).toEqual([
      ['2026-11-05', '2026-11-11', 'round'],
      ['2026-11-14', '2026-11-19', 'round'],
    ]);
  });

  it('03:59에 끝나고 같은 날짜 16:00에 다음 이벤트가 시작하면 이어진 두 칸의 띠 두 개', () => {
    expect(getBands([first, createSchedule('story', '2026-11-12 16:00', '2026-11-20 03:59')])).toEqual([
      ['2026-11-05', '2026-11-11', 'round'],
      ['2026-11-12', '2026-11-19', 'round'],
    ]);
  });

  it('추정 일정의 끝은 흐려짐', () => {
    expect(getBands([markEstimated(first)])).toEqual([['2026-11-05', '2026-11-11', 'fade']]);
  });

  it('띠 유형이 아닌 이벤트와 픽업은 띠를 만들지 않음', () => {
    expect(
      getBands([
        createSchedule('event', '2026-11-05 16:00', '2026-11-12 03:59'),
        createSchedule('pickup', '2026-11-05 16:00', '2026-11-12 03:59'),
      ]),
    ).toEqual([]);
  });
});
