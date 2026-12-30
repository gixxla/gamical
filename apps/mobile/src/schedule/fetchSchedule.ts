import type { Game, GameBundle, Holiday, ScheduleData } from './scheduleData';

// 게임별·공휴일 파일의 현재 이름(api-spec.md GET /data/manifest.json)
interface Manifest {
  games: Record<string, string>;
  holiday: string;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  // 오류 메시지는 로그에 남으므로 주소 대신 파일 이름만 표시
  if (!response.ok) throw new Error(`일정 데이터 받기 실패: ${url.split('/').pop()} (${response.status})`);
  return response.json();
}

// baseUrl은 manifest.json이 있는 폴더 주소(끝에 / 없음)
export async function fetchSchedule(baseUrl: string): Promise<ScheduleData> {
  function fetchFile<T>(fileName: string) {
    return fetchJson<T>(`${baseUrl}/${fileName}`);
  }

  const manifest = await fetchFile<Manifest>('manifest.json');
  const [games, holidays, bundles] = await Promise.all([
    fetchFile<Game[]>('games.json'),
    fetchFile<Holiday[]>(manifest.holiday),
    Promise.all(Object.values(manifest.games).map((fileName) => fetchFile<GameBundle>(fileName))),
  ]);
  return { games, bundles, holidays };
}
