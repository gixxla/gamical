import { fetchSchedule } from '../fetchSchedule';

const BASE_URL = 'https://example.com/data';

function mockFiles(files: Record<string, unknown>) {
  return jest.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const fileName = String(input).replace(`${BASE_URL}/`, '');
    return fileName in files
      ? ({ ok: true, status: 200, json: async () => files[fileName] } as Response)
      : ({ ok: false, status: 404 } as Response);
  });
}

afterEach(() => jest.restoreAllMocks());

describe('일정 데이터 받기(api-spec.md GET /data/manifest.json 응답)', () => {
  const games = [{ id: 'sample', resetTime: '05:00' }];
  const bundle = {
    gameId: 'sample',
    scheduleTypes: [],
    pickupTargetTypes: [],
    attributes: [],
    pickupTargets: [],
    schedules: [],
  };
  const holidays = [{ date: '2027-01-01' }];
  const manifest = { games: { sample: 'sample.a1.json' }, holiday: 'holiday.b2.json' };

  it('manifest가 가리키는 파일을 모음', async () => {
    mockFiles({
      'manifest.json': manifest,
      'games.json': games,
      'sample.a1.json': bundle,
      'holiday.b2.json': holidays,
    });
    await expect(fetchSchedule(BASE_URL)).resolves.toEqual({ games, bundles: [bundle], holidays });
  });

  it('파일이 없으면 주소를 뺀 오류', async () => {
    mockFiles({ 'manifest.json': manifest, 'games.json': games, 'holiday.b2.json': holidays });
    await expect(fetchSchedule(BASE_URL)).rejects.toThrow('일정 데이터 받기 실패: sample.a1.json (404)');
  });
});
