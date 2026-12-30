import type { Schedule } from '../../../../schedule/scheduleData';
import { createSchedule, createTimeline, kstToTimestamp } from '../../../../schedule/testing/sampleGame';
import { formatGroupSummary, formatSubtitle } from '../stationCardText';

const NOW = kstToTimestamp('2026-11-03 12:00');

function createItems(...schedules: Schedule[]) {
  return createTimeline(schedules).items;
}

describe('부제(design-rules.md 역 표지 카드, 카운트다운 단계)', () => {
  it.each([
    ['픽업 · 11/5(목) 13:00 종료', createSchedule('pickup', '2026-11-01 12:00', '2026-11-05 13:00')],
    ['픽업 · 11/5(목) 13:00 시작', createSchedule('pickup', '2026-11-05 13:00', '2026-11-20 13:00')],
    ['주기 콘텐츠 · 다음 업데이트 전 종료', createSchedule('cycle', '2026-11-01 12:00', null)],
  ])('%s', (subtitle, schedule) => {
    expect(formatSubtitle(createItems(schedule)[0], NOW)).toBe(subtitle);
  });

  it('새벽에 끝나면 달력 칸이 아니라 실제 날짜', () => {
    const [item] = createItems(createSchedule('event', '2026-11-01 12:00', '2026-11-06 03:00'));
    expect(formatSubtitle(item, NOW)).toBe('이벤트 · 11/6(금) 03:00 종료');
  });
});

describe('게임 전환 팝업의 요약(design-rules.md 게임 전환)', () => {
  it('날짜는 달력의 끝 칸', () => {
    const items = createItems(
      createSchedule('event', '2026-11-01 12:00', '2026-11-05 13:00'),
      createSchedule('pickup', '2026-11-01 12:00', '2026-11-06 03:00'),
    );
    expect(formatGroupSummary(items, NOW)).toBe('11/5 종료 · 2개');
  });

  it('예정 일정만 있으면 시작 칸', () => {
    const items = createItems(createSchedule('event', '2026-11-12 16:00', '2026-11-26 03:59'));
    expect(formatGroupSummary(items, NOW)).toBe('11/12 시작 · 1개');
  });

  it('종료일 없는 일정만 있으면 다음 업데이트 전 종료', () => {
    const items = createItems(createSchedule('cycle', '2026-11-01 12:00', null));
    expect(formatGroupSummary(items, NOW)).toBe('다음 업데이트 전 종료 · 1개');
  });

  it('일정이 없으면 예정된 일정 없음', () => {
    expect(formatGroupSummary([], NOW)).toBe('예정된 일정 없음');
  });
});
