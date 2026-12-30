import type { Schedule } from '../../../../schedule/scheduleData';
import { createSchedule, createTimeline, kstToTimestamp } from '../../../../schedule/testing/sampleGame';
import type { Lane } from '../../calendar/lanes';
import { createGameCards } from '../gameCards';

const NOW = kstToTimestamp('2026-11-05 12:00');

function createLane(gameId: string, schedules: Schedule[]): Lane {
  return { timeline: createTimeline(schedules, { gameId }), nickname: gameId, color: '#7094C4' };
}

describe('게임별 카드(design-rules.md 역 표지 카드)', () => {
  const ongoing = createSchedule('pickup', '2026-11-01 12:00', '2026-11-20 13:00', '진행 중');
  const upcoming = createSchedule('pickup', '2026-11-06 12:00', '2026-11-20 13:00', '예정');

  function listItemNames(schedules: Schedule[]) {
    return createGameCards([createLane('sample', schedules)], NOW)[0].items.map(({ schedule }) => schedule.name);
  }

  it('처음 보여줄 게임은 마감이 가장 가까운 게임', () => {
    const lanes = [
      createLane('later', [ongoing]),
      createLane('sooner', [createSchedule('event', '2026-11-01 12:00', '2026-11-06 13:00')]),
    ];
    expect(createGameCards(lanes, NOW)[0].nickname).toBe('sooner');
  });

  it('진행 중인 일정이 있으면 예정 일정은 제외', () => {
    expect(listItemNames([upcoming, ongoing])).toEqual(['진행 중']);
  });

  it('진행 중인 일정이 없으면 예정 일정', () => {
    expect(listItemNames([upcoming])).toEqual(['예정']);
  });

  it('예정 일정도 없으면 빈 카드', () => {
    expect(listItemNames([])).toEqual([]);
  });

  it('게임이 없으면 카드 없음(design-rules.md 빈 화면)', () => {
    expect(createGameCards([], NOW)).toEqual([]);
  });
});
