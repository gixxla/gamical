export type FrameStats = {
  frames: number;
  slowFrames: number;
  longestGapMs: number;
};

// 60Hz 화면의 두 프레임(16.7ms × 2). 이보다 길면 한 프레임 이상 건너뛴 것
const SLOW_GAP_MS = 34;

export function summarizeFrames(timestamps: number[]): FrameStats {
  const gaps = timestamps.slice(1).map((time, index) => time - timestamps[index]);
  return {
    frames: gaps.length,
    slowFrames: gaps.filter((gap) => gap > SLOW_GAP_MS).length,
    longestGapMs: Math.round(Math.max(0, ...gaps)),
  };
}

// JS 스레드가 멈춘 시간만 측정됨. 스크롤을 그리는 UI 스레드의 끊김은 안드로이드 개발자 옵션의 막대로 확인
export function recordFrames() {
  const timestamps: number[] = [];
  let handle = requestAnimationFrame(function tick() {
    timestamps.push(performance.now());
    handle = requestAnimationFrame(tick);
  });
  return function stop() {
    cancelAnimationFrame(handle);
    return summarizeFrames(timestamps);
  };
}
