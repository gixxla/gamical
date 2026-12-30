import { findDeadline, findNextItems, sortByDeadline } from '../deadlines';
import type { Schedule } from '../scheduleData';
import { createSchedule, createTimeline, formatDay, kstToTimestamp, setPickupTarget } from '../testing/sampleGame';

const NOW = kstToTimestamp('2026-11-05 12:00');

function findDeadlineNames(schedules: Schedule[], now = NOW) {
  return findDeadline(createTimeline(schedules), now).items.map((item) => item.schedule.name);
}

describe('카드에 보여줄 일정(design-rules.md 역 표지 카드)', () => {
  const early = createSchedule('event', '2026-11-01 12:00', '2026-11-08 13:00', '낮 종료');
  const dawn = createSchedule('pickup', '2026-11-01 12:00', '2026-11-09 03:00', '새벽 종료');
  const later = createSchedule('cycle', '2026-11-01 12:00', '2026-11-09 13:00', '다음 날 종료');

  it('끝 칸이 가장 빠른 일정을 모두, 끝나는 순서로', () => {
    expect(findDeadlineNames([later, dawn, early])).toEqual(['낮 종료', '새벽 종료']);
  });

  it('같은 시각에 끝나면 픽업 → 이벤트 → 주기 콘텐츠', () => {
    const kinds = ['cycle', 'event', 'pickup'] as const;
    expect(
      findDeadlineNames(kinds.map((kind) => createSchedule(kind, '2026-11-01 12:00', '2026-11-08 13:00'))),
    ).toEqual(['pickup', 'event', 'cycle']);
  });

  it('같은 시각에 끝나는 픽업은 캐릭터가 무기보다 먼저', () => {
    const [weapon, character] = (['weapon', 'character'] as const).map((target) =>
      setPickupTarget(createSchedule('pickup', '2026-11-01 12:00', '2026-11-08 13:00', target), target),
    );
    expect(findDeadlineNames([weapon, character])).toEqual(['character', 'weapon']);
  });

  it('무기가 먼저 끝나면 무기부터', () => {
    const weapon = createSchedule('pickup', '2026-11-01 12:00', '2026-11-08 13:00', '무기');
    const character = createSchedule('pickup', '2026-11-01 12:00', '2026-11-08 14:00', '캐릭터');
    expect(findDeadlineNames([setPickupTarget(character, 'character'), setPickupTarget(weapon, 'weapon')])).toEqual([
      '무기',
      '캐릭터',
    ]);
  });

  it('같은 시각에 끝나는 의상 픽업은 데이터에 적힌 공지 순서', () => {
    const outfits = ['공지 첫째', '공지 둘째'].map((name) =>
      setPickupTarget(createSchedule('pickup', '2026-11-01 12:00', '2026-11-08 13:00', name), 'outfit'),
    );
    expect(findDeadlineNames(outfits)).toEqual(['공지 첫째', '공지 둘째']);
  });

  it('이미 끝난 일정은 제외', () => {
    expect(findDeadlineNames([later, dawn, early], kstToTimestamp('2026-11-08 13:00'))).toEqual(['새벽 종료']);
  });

  it('아직 시작하지 않은 일정은 제외', () => {
    const upcoming = createSchedule('event', '2026-11-06 12:00', '2026-11-07 12:00', '시작 전');
    expect(findDeadlineNames([upcoming, later])).toEqual(['다음 날 종료']);
  });

  it('종료일 없는 일정은 종료일이 있는 일정이 없을 때만', () => {
    const open = createSchedule('cycle', '2026-11-01 12:00', null, '종료일 없음');
    expect(findDeadlineNames([open, later])).toEqual(['다음 날 종료']);
    expect(findDeadlineNames([open])).toEqual(['종료일 없음']);
  });

  it('종료일 없는 일정은 다음 버전이 시작되면 제외', () => {
    const open = createSchedule('cycle', '2026-11-01 12:00', null);
    expect(findDeadlineNames([open, createSchedule('version', '2026-11-04 12:00', null)])).toEqual([]);
  });

  describe('새 버전이 11/18 12:00에 시작하고 11/18 07:00에 끝나는 이벤트가 있을 때', () => {
    const timeline = createTimeline([
      createSchedule('version', '2026-10-07 12:00', '2026-11-18 07:00'),
      createSchedule('version', '2026-11-18 12:00', null),
      createSchedule('pickup', '2026-11-01 12:00', '2026-11-17 16:00', '16시 종료'),
      createSchedule('cycle', '2026-11-01 12:00', '2026-11-18 04:00', '04시 종료'),
      createSchedule('event', '2026-11-01 12:00', '2026-11-18 07:00', '07시 종료'),
      createSchedule('pickup', '2026-11-01 12:00', '2026-11-18 22:00', '22시 종료'),
    ]);

    it.each([
      ['2026-11-17 12:00', '2026-11-17', ['16시 종료', '04시 종료', '07시 종료']],
      ['2026-11-17 16:00', '2026-11-17', ['04시 종료', '07시 종료']],
      ['2026-11-18 06:00', '2026-11-17', ['07시 종료']],
      ['2026-11-18 07:00', '2026-11-18', ['22시 종료']],
    ])('%s에는 %s 묶음의 남은 일정', (now, endDay, names) => {
      const deadline = findDeadline(timeline, kstToTimestamp(now));
      expect(formatDay(deadline.endDay)).toBe(endDay);
      expect(deadline.items.map((item) => item.schedule.name)).toEqual(names);
    });

    it('카운트다운의 기준은 당긴 날짜가 아니라 실제 종료 시각', () => {
      const { endTimestamp, items } = findDeadline(timeline, kstToTimestamp('2026-11-18 06:00'));
      expect(endTimestamp).toBe(kstToTimestamp('2026-11-18 07:00'));
      expect(items[0].endTimestamp).toBe(kstToTimestamp('2026-11-18 07:00'));
    });
  });
});

describe('예정 일정(design-rules.md 역 표지 카드)', () => {
  it('시작 칸이 가장 빠른 날의 일정을 시작하는 순서로, 같으면 픽업 → 이벤트 → 주기 콘텐츠', () => {
    const timeline = createTimeline([
      createSchedule('event', '2026-11-08 12:00', '2026-11-20 13:00', '다음 날 시작'),
      createSchedule('pickup', '2026-11-08 04:00', '2026-11-20 13:00', '새벽 시작'),
      createSchedule('cycle', '2026-11-07 12:00', '2026-11-20 13:00', '주기 콘텐츠'),
      createSchedule('pickup', '2026-11-07 12:00', '2026-11-20 13:00', '픽업'),
    ]);
    const names = findNextItems(timeline, NOW).map(({ schedule }) => schedule.name);
    expect(names).toEqual(['픽업', '주기 콘텐츠', '새벽 시작']);
  });

  it('예정 일정이 없으면 빈 목록', () => {
    expect(findNextItems(createTimeline([]), NOW)).toEqual([]);
  });
});

describe('마감 순 정렬(design-rules.md 게임 전환)', () => {
  function createPickupTimeline(gameId: string, end: string | null) {
    return createTimeline([createSchedule('pickup', '2026-11-01 12:00', end)], { gameId });
  }

  it('빨리 끝나는 게임부터, 마감이 같으면 우선순위 순', () => {
    const games = [
      createPickupTimeline('a', '2026-11-20 13:00'),
      createPickupTimeline('b', '2026-11-07 13:00'),
      createPickupTimeline('c', '2026-11-07 13:00'),
    ];
    expect(sortByDeadline(games, NOW).map(({ gameId }) => gameId)).toEqual(['b', 'c', 'a']);
  });

  it('종료일이 없는 게임은 뒤, 진행 중인 일정이 없는 게임은 맨 뒤', () => {
    const games = [
      createTimeline([], { gameId: 'none' }),
      createPickupTimeline('open', null),
      createPickupTimeline('dated', '2026-11-20 13:00'),
    ];
    expect(sortByDeadline(games, NOW).map(({ gameId }) => gameId)).toEqual(['dated', 'open', 'none']);
  });
});
