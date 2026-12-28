import { findDeadline, sortByDeadline } from '../deadlines';
import { schedule, timelineOf, timeOf } from '../testing/sampleGame';

const NOW = timeOf('2026-11-05 12:00');

const namesOf = (schedules: Parameters<typeof timelineOf>[0], now = NOW) =>
  findDeadline(timelineOf(schedules), now).items.map((item) => item.schedule.name);

describe('카드에 보여줄 일정(design-rules.md 역 표지 카드)', () => {
  const early = schedule('event', '2026-11-01 12:00', '2026-11-08 13:00', '낮 종료');
  const dawn = schedule('pickup', '2026-11-01 12:00', '2026-11-09 03:00', '새벽 종료');
  const later = schedule('cycle', '2026-11-01 12:00', '2026-11-09 13:00', '다음 날 종료');

  it('가장 빨리 끝나는 게임일의 일정을 모두, 끝나는 순서로', () => {
    expect(namesOf([later, dawn, early])).toEqual(['낮 종료', '새벽 종료']);
  });

  it('이미 끝난 일정은 제외', () => {
    expect(namesOf([later, dawn, early], timeOf('2026-11-08 13:00'))).toEqual(['새벽 종료']);
  });

  it('아직 시작하지 않은 일정은 제외', () => {
    const upcoming = schedule('event', '2026-11-06 12:00', '2026-11-07 12:00', '시작 전');
    expect(namesOf([upcoming, later])).toEqual(['다음 날 종료']);
  });

  it('종료일 없는 일정은 종료일이 있는 일정이 없을 때만', () => {
    const open = schedule('cycle', '2026-11-01 12:00', null, '종료일 없음');
    expect(namesOf([open, later])).toEqual(['다음 날 종료']);
    expect(namesOf([open])).toEqual(['종료일 없음']);
  });

  it('종료일 없는 일정은 다음 버전이 시작되면 제외', () => {
    const open = schedule('cycle', '2026-11-01 12:00', null);
    expect(namesOf([open, schedule('version', '2026-11-04 12:00', null)])).toEqual([]);
  });

  it('버전 교체로 끝 칸을 당겨도 실제 종료 게임일로 묶음', () => {
    const schedules = [
      schedule('version', '2026-11-01 12:00', '2026-11-11 07:00'),
      schedule('version', '2026-11-11 12:00', null),
      schedule('pickup', '2026-11-01 12:00', '2026-11-10 16:00', '전날 종료'),
      schedule('cycle', '2026-11-01 12:00', '2026-11-11 07:00', '버전과 함께 종료'),
    ];
    expect(namesOf(schedules)).toEqual(['전날 종료']);
  });
});

describe('마감 순 정렬(design-rules.md 게임 전환)', () => {
  const game = (gameId: string, end: string | null) =>
    timelineOf([schedule('pickup', '2026-11-01 12:00', end)], { gameId });

  it('빨리 끝나는 게임부터, 마감이 같으면 우선순위 순', () => {
    const games = [game('a', '2026-11-20 13:00'), game('b', '2026-11-07 13:00'), game('c', '2026-11-07 13:00')];
    expect(sortByDeadline(games, NOW).map(({ gameId }) => gameId)).toEqual(['b', 'c', 'a']);
  });

  it('종료일이 없는 게임은 뒤, 진행 중인 일정이 없는 게임은 맨 뒤', () => {
    const games = [timelineOf([], { gameId: 'none' }), game('open', null), game('dated', '2026-11-20 13:00')];
    expect(sortByDeadline(games, NOW).map(({ gameId }) => gameId)).toEqual(['dated', 'open', 'none']);
  });
});
