import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { nextDayChangeTimestamp, todayGameDay, type GameDay } from './gameDay';
import type { Game } from './scheduleData';

// '오늘'을 앱 시작, 앱 복귀, 가장 늦은 리셋 시각에 다시 계산(design-rules.md 달력)
export function useToday(games: Game[]): GameDay {
  const [now, setNow] = useState(Date.now);

  // 앱이 백그라운드에 있으면 타이머가 멈출 수 있어 복귀할 때도 확인
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(Date.now());
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setNow(Date.now()), nextDayChangeTimestamp(now, games) - now);
    return () => clearTimeout(timer);
  }, [now, games]);

  return todayGameDay(now, games);
}
