import type { Schedule } from '../../../../schedule/scheduleData';
import { createSchedule, createTimeline, parseDay, setPickupTarget } from '../../../../schedule/testing/sampleGame';
import type { Lane } from '../../calendar/lanes';
import { findEndingItems, findStartingItems, type DayItemGroup } from '../dayItems';

function createLane(gameId: string, schedules: Schedule[]): Lane {
  return { timeline: createTimeline(schedules, { gameId }), nickname: gameId, color: '#7094C4' };
}

function listNames(groups: DayItemGroup[]) {
  return groups.map(({ gameId, items }) => [gameId, items.map(({ schedule }) => schedule.name)]);
}

describe('그날의 일정(design-rules.md 날짜 상세 목록)', () => {
  it('종료와 시작을 나누고, 그날과 관계없는 일정은 제외', () => {
    const lanes = [
      createLane('a', [
        createSchedule('event', '2026-11-01 12:00', '2026-11-05 13:00', '끝'),
        createSchedule('event', '2026-11-05 13:00', '2026-11-20 13:00', '시작'),
        createSchedule('event', '2026-11-01 12:00', '2026-11-20 13:00', '진행 중'),
      ]),
    ];
    expect(listNames(findEndingItems(lanes, parseDay('2026-11-05')))).toEqual([['a', ['끝']]]);
    expect(listNames(findStartingItems(lanes, parseDay('2026-11-05')))).toEqual([['a', ['시작']]]);
  });

  it('버전 자체는 넣지 않음', () => {
    const lanes = [createLane('a', [createSchedule('version', '2026-11-05 12:00', '2026-12-17 07:00')])];
    expect(findStartingItems(lanes, parseDay('2026-11-05'))).toEqual([]);
    expect(findEndingItems(lanes, parseDay('2026-12-17'))).toEqual([]);
  });

  it('게임은 레인 순서이고, 그날 일정이 없는 게임은 제외', () => {
    const lanes = [
      createLane('b', [createSchedule('event', '2026-11-05 20:00', '2026-11-20 13:00')]),
      createLane('빈 게임', []),
      createLane('a', [createSchedule('event', '2026-11-05 10:00', '2026-11-20 13:00')]),
    ];
    expect(findStartingItems(lanes, parseDay('2026-11-05')).map(({ gameId }) => gameId)).toEqual(['b', 'a']);
  });

  it('이른 시각부터, 같으면 역 표지 카드와 같은 순서', () => {
    const start = '2026-11-01 12:00';
    const end = '2026-11-05 13:00';
    const lanes = [
      createLane('a', [
        createSchedule('cycle', start, end, '주기'),
        createSchedule('event', start, end, '이벤트'),
        setPickupTarget(createSchedule('pickup', start, end, '무기'), 'weapon'),
        setPickupTarget(createSchedule('pickup', start, end, '캐릭터'), 'character'),
        createSchedule('cycle', start, '2026-11-05 10:00', '먼저 끝남'),
      ]),
    ];
    expect(listNames(findEndingItems(lanes, parseDay('2026-11-05')))).toEqual([
      ['a', ['먼저 끝남', '캐릭터', '무기', '이벤트', '주기']],
    ]);
  });

  it('새 버전 때문에 당긴 일정은 달력의 끝 칸에 표시(design-rules.md 버전이 바뀔 때)', () => {
    const lanes = [
      createLane('a', [
        createSchedule('version', '2026-11-18 12:00', '2026-12-30 07:00'),
        createSchedule('event', '2026-11-01 12:00', '2026-11-18 07:00', '당긴 일정'),
      ]),
    ];
    expect(listNames(findEndingItems(lanes, parseDay('2026-11-17')))).toEqual([['a', ['당긴 일정']]]);
    expect(findEndingItems(lanes, parseDay('2026-11-18'))).toEqual([]);
  });
});
