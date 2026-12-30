import type { Animated } from 'react-native';

import { getMonthHeight } from './calendarMetrics';
import type { Month } from './months';
import { countWeeks } from './monthWeeks';

const MAX_WEEKS = 6;

// 달력은 항상 6주 높이. 달마다 남는 높이만큼 상세 목록을 위로 올려 빈칸을 없앰
export function getCalendarHeight(laneCount: number) {
  return getMonthHeight(MAX_WEEKS, laneCount);
}

export function getBlankHeight(month: Month, laneCount: number) {
  return getCalendarHeight(laneCount) - getMonthHeight(countWeeks(month), laneCount);
}

// 달력을 넘긴 거리에 맞춰 상세 목록이 손가락을 따라 움직이는 세로 위치
export function createSlideY(scrollX: Animated.Value, months: Month[], laneCount: number, width: number) {
  const offsets = months.map((month) => -getBlankHeight(month, laneCount));
  return scrollX.interpolate({
    // interpolate에는 값이 두 개 이상 필요해 마지막 달을 한 번 더 넣음
    inputRange: [...offsets, 0].map((_, index) => index * width),
    outputRange: [...offsets, offsets[offsets.length - 1]],
    extrapolate: 'clamp',
  });
}
