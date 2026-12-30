import { useEffect, useState } from 'react';

import { fetchSchedule } from '../schedule/fetchSchedule';
import type { ScheduleData } from '../schedule/scheduleData';

// 공개 저장소에 적지 않는 값. 각자의 .env.local이나 EAS 환경 변수에 등록
const DATA_URL = process.env.EXPO_PUBLIC_DATA_URL;

async function loadSchedule() {
  if (!DATA_URL) throw new Error('EXPO_PUBLIC_DATA_URL이 없습니다');
  return fetchSchedule(DATA_URL);
}

// 데이터 받기 작업(기기 캐시, 오프라인 안내) 전까지 쓰는 임시 연결. 받기 전이거나 실패하면 null
export function useDevSchedule(): ScheduleData | null {
  const [data, setData] = useState<ScheduleData | null>(null);

  useEffect(() => {
    loadSchedule().then(setData).catch(console.error);
  }, []);

  return data;
}
