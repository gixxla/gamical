import type { Schedule } from '../../../../schedule/scheduleData';
import { createSchedule, createTimeline, setPickupTarget } from '../../../../schedule/testing/sampleGame';
import { formatEndTime, formatItemSubtitle, formatStartTime } from '../dayDetailText';

const PICKUP = createSchedule('pickup', '2026-11-05 13:00', '2026-11-20 13:00');

function createItem(schedule: Schedule, others: Schedule[] = []) {
  return createTimeline([schedule, ...others]).items[0];
}

describe('부제(design-rules.md 날짜 상세 목록)', () => {
  it.each([
    ['한정 헤드헌팅 · 6성 불 가드 「가상 인물」', setPickupTarget(PICKUP, 'character')],
    ['한정 헤드헌팅 #2 · 6성 한손검 「가상 검」', { ...setPickupTarget(PICKUP, 'weapon'), round: 2 }],
    [
      '한정 헤드헌팅 · 6성 불 가드 「가상 인물」, 6성 한손검 「가상 검」',
      { ...PICKUP, pickupTargetIds: ['character', 'weapon'] },
    ],
    ['기간 한정 이벤트', createSchedule('event', '2026-11-05 13:00', '2026-11-20 13:00')],
  ])('%s', (subtitle, schedule) => {
    expect(formatItemSubtitle(createItem(schedule))).toBe(subtitle);
  });
});

describe('시각(design-rules.md 실제 날짜 표기)', () => {
  it('달력 칸과 실제 날짜가 같으면 시각만', () => {
    const item = createItem(PICKUP);
    expect(formatStartTime(item)).toBe('13:00');
    expect(formatEndTime(item)).toBe('13:00');
  });

  it('새벽이라 실제 날짜가 다음 날이면 날짜도 함께', () => {
    const item = createItem(createSchedule('event', '2026-11-05 02:00', '2026-11-06 03:00'));
    expect(formatStartTime(item)).toBe('11/5(목) 02:00');
    expect(formatEndTime(item)).toBe('11/6(금) 03:00');
  });

  it('새 버전 때문에 칸을 당긴 일정도 실제 날짜와 함께(design-rules.md 버전이 바뀔 때)', () => {
    const item = createItem(createSchedule('event', '2026-11-01 12:00', '2026-12-23 07:00'), [
      createSchedule('version', '2026-12-23 12:00', '2027-02-01 07:00'),
    ]);
    expect(formatEndTime(item)).toBe('12/23(수) 07:00');
  });

  it('종료일이 없으면 다음 버전이 공지돼도 시각 대신 업데이트 전', () => {
    const item = createItem(createSchedule('cycle', '2026-11-01 12:00', null), [
      createSchedule('version', '2026-12-23 12:00', '2027-02-01 07:00'),
    ]);
    expect(formatEndTime(item)).toBe('업데이트 전');
  });
});
