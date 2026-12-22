import { StyleSheet, Text } from 'react-native';

import { DAY_NUMBER_HEIGHT } from './calendarMetrics';
import type { DayCell } from './calendarTypes';

// 달력 본 구현에서 시안 값으로 바꿀 임시 색
const TEXT_COLOR = { weekday: '#1A1A1A', offday: '#8C8C8C', outside: '#D0D0D0' };

function textColor(day: DayCell) {
  if (day.isOutside) return TEXT_COLOR.outside;
  return day.isOffday ? TEXT_COLOR.offday : TEXT_COLOR.weekday;
}

export function DayNumber({ day }: { day: DayCell }) {
  return <Text style={[styles.number, { color: textColor(day) }]}>{day.day}</Text>;
}

const styles = StyleSheet.create({
  number: {
    flex: 1,
    height: DAY_NUMBER_HEIGHT,
    lineHeight: DAY_NUMBER_HEIGHT,
    textAlign: 'center',
    fontSize: 12,
  },
});
