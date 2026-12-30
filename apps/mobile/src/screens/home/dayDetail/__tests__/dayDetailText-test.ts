import type { Schedule } from '../../../../schedule/scheduleData';
import { createSchedule, createTimeline, setPickupTarget } from '../../../../schedule/testing/sampleGame';
import { createEndTimeText, createStartTimeText, formatItemSubtitle } from '../dayDetailText';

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
  it('달력 칸과 실제 날짜가 같으면 날짜 없이', () => {
    const item = createItem(PICKUP);
    expect(createStartTimeText(item)).toEqual({ time: '13:00', label: '시작' });
    expect(createEndTimeText(item)).toEqual({ time: '13:00', label: '종료' });
  });

  it('새벽이라 실제 날짜가 다음 날이면 아래 줄에 날짜도 함께', () => {
    const item = createItem(createSchedule('event', '2026-11-05 02:00', '2026-11-06 03:00'));
    expect(createStartTimeText(item)).toEqual({ time: '02:00', label: '11/5(목) 시작' });
    expect(createEndTimeText(item)).toEqual({ time: '03:00', label: '11/6(금) 종료' });
  });

  it('새 버전 때문에 칸을 당긴 일정도 실제 날짜와 함께(design-rules.md 버전이 바뀔 때)', () => {
    const item = createItem(createSchedule('event', '2026-11-01 12:00', '2026-12-23 07:00'), [
      createSchedule('version', '2026-12-23 12:00', '2027-02-01 07:00'),
    ]);
    expect(createEndTimeText(item)).toEqual({ time: '07:00', label: '12/23(수) 종료' });
  });

  it('종료일이 없으면 다음 버전이 공지돼도 시각 대신 업데이트 전', () => {
    const item = createItem(createSchedule('cycle', '2026-11-01 12:00', null), [
      createSchedule('version', '2026-12-23 12:00', '2027-02-01 07:00'),
    ]);
    expect(createEndTimeText(item)).toEqual({ time: '업데이트 전', label: '종료' });
  });
});
