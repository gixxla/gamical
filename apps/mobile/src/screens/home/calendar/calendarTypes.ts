import type { CalendarDay } from '../../../schedule/calendarDay';
import type { ItemKind } from '../../../schedule/gameTimeline';

// 띠 칸 상태의 뜻은 design-rules.md 띠 칸 상태(band-cell)
export type BandState = 'full' | 'start' | 'end' | 'single' | 'none' | 'fade-end';

export interface LaneCell {
  color: string;
  bandState: BandState;
  startKinds: ItemKind[];
  endKinds: ItemKind[];
  // 그날 두 개 이상 끝나는 종류
  multipleEndKinds: ItemKind[];
}

export interface DayCell {
  key: string;
  calendarDay: CalendarDay;
  day: number;
  isOutside: boolean;
  isOffday: boolean;
  isToday: boolean;
  lanes: LaneCell[];
}
