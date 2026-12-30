import { useEffect, useState } from 'react';

const MS_PER_SECOND = 1000;

function getCurrentSecond() {
  return Math.floor(Date.now() / MS_PER_SECOND) * MS_PER_SECOND;
}

// 초 단위로 내린 현재 시각. 부르는 컴포넌트가 매초 다시 그려지므로 카운트다운이 있는 곳에서만 사용
export function useNow(): number {
  const [now, setNow] = useState(getCurrentSecond);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // 간격이 밀려 초를 건너뛰지 않게 매번 다음 초까지 남은 시간만큼 기다림
    function scheduleNextTick() {
      timer = setTimeout(
        () => {
          setNow(getCurrentSecond());
          scheduleNextTick();
        },
        MS_PER_SECOND - (Date.now() % MS_PER_SECOND),
      );
    }
    scheduleNextTick();
    return () => clearTimeout(timer);
  }, []);

  return now;
}
