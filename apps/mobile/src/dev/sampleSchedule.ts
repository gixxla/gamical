import type { Game, GameBundle, Schedule, ScheduleData, ScheduleKind } from '../schedule/scheduleData';

// 데이터 받기 작업 전까지 달력을 확인하는 가상 일정. 실제 게임 일정이 아님
type SampleRow = [kind: ScheduleKind, start: string, end: string | null];
type SampleGame = { game: Game; bandKind: ScheduleKind; rows: SampleRow[]; estimatedFrom?: string };

// 시각은 KST '2027-01-05 12:00' 형식
const toIso = (kst: string) => `${kst.replace(' ', 'T')}+09:00`;

const SCHEDULE_KINDS: ScheduleKind[] = ['version', 'pickup', 'event', 'cycle'];

function createBundle({ game, bandKind, rows, estimatedFrom }: SampleGame): GameBundle {
  const typeId = (kind: ScheduleKind) => `${game.id}.type.${kind}`;
  return {
    gameId: game.id,
    scheduleTypes: SCHEDULE_KINDS.map((kind) => ({ id: typeId(kind), kind, isBand: kind === bandKind })),
    schedules: rows.map(([kind, start, end], index): Schedule => ({
      id: `${game.id}.sample.${index}`,
      scheduleTypeId: typeId(kind),
      name: `가상 일정 ${index + 1}`,
      startAt: toIso(start),
      endAt: end === null ? null : toIso(end),
      isEstimated: estimatedFrom !== undefined && start >= estimatedFrom,
    })),
  };
}

const SAMPLE_GAMES: SampleGame[] = [
  {
    game: { id: 'hsr', resetTime: '05:00' },
    bandKind: 'version',
    rows: [
      ['version', '2026-12-02 12:00', '2027-01-13 07:00'],
      ['version', '2027-01-13 12:00', '2027-02-24 07:00'],
      ['pickup', '2026-12-02 12:00', '2026-12-23 12:59'],
      ['pickup', '2026-12-23 13:00', '2027-01-13 07:00'],
      ['pickup', '2026-12-23 13:00', '2027-01-13 07:00'],
      ['pickup', '2027-01-13 12:00', '2027-02-03 12:59'],
      ['event', '2026-12-18 12:00', '2027-01-13 07:00'],
      ['event', '2027-01-15 12:00', '2027-02-01 04:59'],
      ['cycle', '2026-12-21 05:00', '2027-01-04 05:00'],
      ['cycle', '2027-01-04 05:00', '2027-01-18 05:00'],
      ['cycle', '2027-01-18 05:00', '2027-02-01 05:00'],
    ],
  },
  {
    game: { id: 'nikki', resetTime: '05:00' },
    bandKind: 'version',
    rows: [
      ['version', '2026-12-10 12:00', null],
      ['pickup', '2026-12-10 12:00', '2026-12-29 03:00'],
      ['pickup', '2026-12-29 05:00', '2027-01-08 03:00'],
      ['cycle', '2026-12-28 05:00', '2027-01-04 05:00'],
    ],
  },
  {
    game: { id: 'efd', resetTime: '05:00' },
    bandKind: 'version',
    rows: [
      ['version', '2026-11-25 12:00', '2027-01-07 07:00'],
      ['version', '2027-01-07 12:00', null],
      ['pickup', '2026-12-16 13:00', '2027-01-06 12:59'],
      ['pickup', '2027-01-07 13:00', '2027-01-26 12:59'],
      ['event', '2026-12-20 13:00', '2027-01-06 05:00'],
      ['event', '2026-12-24 13:00', '2027-01-06 05:00'],
      ['event', '2027-01-07 13:00', '2027-01-20 05:00'],
      ['cycle', '2026-12-30 13:00', '2027-01-20 05:00'],
      ['cycle', '2027-01-07 13:00', null],
    ],
  },
  {
    game: { id: 'ark', resetTime: '04:00' },
    bandKind: 'event',
    estimatedFrom: '2027-01-19',
    rows: [
      ['event', '2026-12-22 16:00', '2027-01-05 03:59'],
      ['event', '2027-01-08 16:00', '2027-01-16 03:59'],
      ['event', '2027-01-21 16:00', '2027-01-30 03:59'],
      ['pickup', '2026-12-22 16:00', '2027-01-05 03:59'],
      ['pickup', '2027-01-06 16:00', '2027-01-16 03:59'],
      ['cycle', '2027-01-18 16:00', '2027-01-28 03:59'],
    ],
  },
];

export const sampleSchedule: ScheduleData = {
  games: SAMPLE_GAMES.map(({ game }) => game),
  bundles: SAMPLE_GAMES.map(createBundle),
  holidays: [{ date: '2026-12-25' }, { date: '2027-01-01' }],
};
