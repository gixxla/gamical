import type { Schedule } from '../../../../schedule/scheduleData';
import { createSchedule, createTimeline, markEstimated, parseDay } from '../../../../schedule/testing/sampleGame';
import { createLaneCell } from '../laneCell';

function getCell(schedules: Schedule[], date: string) {
  return createLaneCell(createTimeline(schedules), '#000000', parseDay(date));
}

describe('띠 칸 상태(design-rules.md 띠 칸 상태)', () => {
  const story = createSchedule('story', '2026-11-05 16:00', '2026-11-08 03:59');

  function getBandState(schedules: Schedule[], date: string) {
    return getCell(schedules, date).bandState;
  }

  it.each([
    ['2026-11-04', 'none'],
    ['2026-11-05', 'start'],
    ['2026-11-06', 'full'],
    ['2026-11-07', 'end'],
    ['2026-11-08', 'none'],
  ])('%s은 %s', (date, state) => {
    expect(getBandState([story], date)).toBe(state);
  });

  it('하루짜리는 single', () => {
    expect(getBandState([createSchedule('story', '2026-11-05 16:00', '2026-11-06 03:59')], '2026-11-05')).toBe(
      'single',
    );
  });

  it('추정 일정의 끝은 fade-end', () => {
    expect(getBandState([markEstimated(story)], '2026-11-07')).toBe('fade-end');
  });
});

describe('마커(design-rules.md 마커 규칙)', () => {
  const kinds = ['cycle', 'pickup', 'event'] as const;

  it('시작 순서는 픽업 → 이벤트 → 주기 콘텐츠', () => {
    const schedules = kinds.map((kind) => createSchedule(kind, '2026-11-05 12:00', '2026-11-20 12:00'));
    expect(getCell(schedules, '2026-11-05').startKinds).toEqual(['pickup', 'event', 'cycle']);
  });

  it('끝 순서는 주기 콘텐츠 → 이벤트 → 픽업', () => {
    const schedules = kinds.map((kind) => createSchedule(kind, '2026-11-05 12:00', '2026-11-20 12:00'));
    expect(getCell(schedules, '2026-11-20').endKinds).toEqual(['cycle', 'event', 'pickup']);
  });

  it('같은 종류가 여러 개 끝나면 마커는 하나, 여러 개 표시', () => {
    const schedules = [
      createSchedule('pickup', '2026-11-05 12:00', '2026-11-20 12:00', 'a'),
      createSchedule('pickup', '2026-11-05 12:00', '2026-11-20 15:00', 'b'),
      createSchedule('event', '2026-11-05 12:00', '2026-11-20 12:00'),
    ];
    expect(getCell(schedules, '2026-11-20')).toMatchObject({
      endKinds: ['event', 'pickup'],
      multipleEndKinds: ['pickup'],
    });
  });

  it('같은 종류가 여러 개 시작해도 별도 표시 없음', () => {
    const schedules = [
      createSchedule('pickup', '2026-11-05 12:00', '2026-11-20 12:00', 'a'),
      createSchedule('pickup', '2026-11-05 12:00', '2026-11-21 12:00', 'b'),
    ];
    expect(getCell(schedules, '2026-11-05')).toMatchObject({ startKinds: ['pickup'], multipleEndKinds: [] });
  });

  it('버전은 마커 없이 띠만', () => {
    const cell = getCell([createSchedule('version', '2026-11-05 12:00', '2026-12-17 07:00')], '2026-11-05');
    expect(cell).toMatchObject({ bandState: 'start', startKinds: [], endKinds: [] });
  });

  it('띠가 되는 이벤트에는 이벤트 마커도 표시', () => {
    const cell = getCell([createSchedule('story', '2026-11-05 16:00', '2026-11-12 03:59')], '2026-11-05');
    expect(cell).toMatchObject({ bandState: 'start', startKinds: ['event'] });
  });

  it('띠 없는 날에 시작하는 일정도 마커 표시', () => {
    const cell = getCell([createSchedule('pickup', '2026-11-05 16:00', '2026-11-12 03:59')], '2026-11-05');
    expect(cell).toMatchObject({ bandState: 'none', startKinds: ['pickup'] });
  });

  it('버전 교체일: 끝 마커는 이전 띠의 마지막 칸, 시작 마커는 새 띠의 첫 칸(design-rules.md 버전이 바뀔 때)', () => {
    const schedules = [
      createSchedule('version', '2026-11-11 12:00', '2026-12-23 07:00'),
      createSchedule('version', '2026-12-23 12:00', '2027-02-03 07:00'),
      createSchedule('cycle', '2026-11-11 12:00', '2026-12-23 07:00'),
      createSchedule('pickup', '2026-12-23 12:00', '2027-01-13 12:00'),
    ];
    expect(getCell(schedules, '2026-12-22')).toMatchObject({ bandState: 'end', startKinds: [], endKinds: ['cycle'] });
    expect(getCell(schedules, '2026-12-23')).toMatchObject({
      bandState: 'start',
      startKinds: ['pickup'],
      endKinds: [],
    });
  });
});
