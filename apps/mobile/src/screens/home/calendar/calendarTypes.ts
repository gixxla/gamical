// 띠 칸 상태의 뜻은 design-rules.md 띠 칸 상태(band-cell)
export type BandState = 'full' | 'start' | 'end' | 'single' | 'none' | 'fade-end';
export type MarkerKind = 'pickup' | 'event' | 'cycle';

export type LaneCell = {
  color: string;
  band: BandState;
  starts: MarkerKind[];
  ends: MarkerKind[];
  // 그날 두 개 이상 끝나는 종류
  multipleEnds: MarkerKind[];
};

export type DayCell = {
  key: string;
  day: number;
  isOutside: boolean;
  isOffday: boolean;
  isToday: boolean;
  lanes: LaneCell[];
};

export type MonthPageData = {
  key: string;
  label: string;
  weeks: DayCell[][];
};
