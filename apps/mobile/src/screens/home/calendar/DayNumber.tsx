import { StyleSheet, Text } from 'react-native';

import { colors } from '../../../theme/colors';
import { DAY_NUMBER_HEIGHT } from './calendarMetrics';
import type { DayCell } from './calendarTypes';

// 휴일과 다른 달에 어떤 회색을 쓸지는 달력 본 구현에서 시안 값으로 확정
const TEXT_COLOR = { weekday: colors.accent, offday: colors.gray, outside: colors.gray4 };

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
