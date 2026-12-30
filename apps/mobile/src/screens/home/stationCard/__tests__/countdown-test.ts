import { createSchedule, createTimeline, kstToTimestamp, parseDay } from '../../../../schedule/testing/sampleGame';
import { getCountdown } from '../countdown';

function getPickupCountdown(end: string | null, now: string, start = '2026-10-01 12:00') {
  const [item] = createTimeline([createSchedule('pickup', start, end)]).items;
  return getCountdown(item, parseDay(now.slice(0, 10)), kstToTimestamp(now));
}

describe('카운트다운 단계(design-rules.md 카운트다운 단계)', () => {
  it.each([
    ['2026-11-05 11:51:31', '01:08:29', 'urgent'],
    ['2026-11-05 12:59:59', '00:00:01', 'urgent'],
    ['2026-11-04 13:00:01', '23:59:59', 'urgent'],
    ['2026-11-04 13:00:00', '24:00:00', 'soon'],
    ['2026-11-02 13:00:01', '71:59:59', 'soon'],
    ['2026-11-02 13:00:00', 'D-3', 'later'],
  ])('11/5 13:00에 끝나는 일정을 %s에 보면 %s', (now, text, stage) => {
    expect(getPickupCountdown('2026-11-05 13:00', now)).toEqual({ text, stage });
  });

  it('문서의 예: 11/5에 보는 11/14 03:00 종료는 D-8', () => {
    expect(getPickupCountdown('2026-11-14 03:00', '2026-11-05 12:00')?.text).toBe('D-8');
  });

  it('종료일이 없으면 미정', () => {
    expect(getPickupCountdown(null, '2026-11-05 12:00')).toEqual({ text: '미정', stage: 'undecided' });
  });

  it('예정 일정은 표시 없음(design-rules.md 역 표지 카드)', () => {
    expect(getPickupCountdown('2026-11-20 13:00', '2026-11-05 12:00', '2026-11-06 12:00')).toBeNull();
  });
});
