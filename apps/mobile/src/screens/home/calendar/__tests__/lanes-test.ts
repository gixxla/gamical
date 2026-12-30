import type { ScheduleData } from '../../../../schedule/scheduleData';
import { parseDay } from '../../../../schedule/testing/sampleGame';
import { createLanes, type GameSetting } from '../lanes';

function createBundle(gameId: string) {
  return { gameId, scheduleTypes: [], pickupTargetTypes: [], attributes: [], pickupTargets: [], schedules: [] };
}

const data: ScheduleData = {
  games: [
    { id: 'first', resetTime: '05:00' },
    { id: 'second', resetTime: '04:00' },
  ],
  bundles: [createBundle('first'), createBundle('second')],
  holidays: [],
};

function listLaneGameIds(gameIds: string[]) {
  const settings = gameIds.map((gameId): GameSetting => ({ gameId, nickname: gameId, color: '#7094C4' }));
  return createLanes(data, settings, parseDay('2026-11-15')).map(({ timeline }) => timeline.gameId);
}

it('레인 순서는 사용자가 정한 게임 순서(design-rules.md 레인)', () => {
  expect(listLaneGameIds(['second', 'first'])).toEqual(['second', 'first']);
});

it('지원 목록에서 빠진 게임은 레인 없음(design-rules.md 빈 화면)', () => {
  expect(listLaneGameIds(['removed', 'first'])).toEqual(['first']);
});
