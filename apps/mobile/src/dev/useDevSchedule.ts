import { useEffect, useState } from 'react';

import { fetchSchedule } from '../schedule/fetchSchedule';
import type { ScheduleData } from '../schedule/scheduleData';
import { sampleSchedule } from './sampleSchedule';

// 공개 저장소에 적지 않는 값. 각자의 .env.local이나 EAS 환경 변수에 등록
const DATA_URL = process.env.EXPO_PUBLIC_DATA_URL;

// 데이터 받기 작업(기기 캐시, 오프라인 안내) 전까지 쓰는 임시 연결. 주소가 없으면 가상 일정, 받는 중이면 null
export function useDevSchedule(): ScheduleData | null {
  const [data, setData] = useState<ScheduleData | null>(DATA_URL ? null : sampleSchedule);

  useEffect(() => {
    if (DATA_URL) fetchSchedule(DATA_URL).then(setData).catch(console.error);
  }, []);

  return data;
}
