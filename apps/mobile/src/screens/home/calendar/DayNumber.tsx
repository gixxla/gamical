import { StyleSheet, Text } from 'react-native';

import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import { DAY_NUMBER_FONT_SIZE, DAY_NUMBER_FONT_WEIGHT, DAY_NUMBER_HEIGHT, TODAY_PILL_RADIUS } from './calendarMetrics';
import type { DayCell } from './calendarTypes';

const TEXT_COLOR = { weekday: COLORS.black, offday: COLORS.gray2, outside: COLORS.gray4 };

function getTextColor(day: DayCell) {
  if (day.isOutside) return TEXT_COLOR.outside;
  return day.isOffday ? TEXT_COLOR.offday : TEXT_COLOR.weekday;
}

interface Props {
  day: DayCell;
}

export function DayNumber({ day }: Props) {
  return <Text style={[styles.number, { color: getTextColor(day) }, day.isToday && styles.today]}>{day.day}</Text>;
}

const styles = StyleSheet.create({
  number: {
    flex: 1,
    height: DAY_NUMBER_HEIGHT,
    lineHeight: DAY_NUMBER_HEIGHT,
    textAlign: 'center',
    fontFamily: FONTS.rubik,
    fontSize: DAY_NUMBER_FONT_SIZE,
    fontWeight: DAY_NUMBER_FONT_WEIGHT,
  },
  today: { backgroundColor: COLORS.gray4, borderRadius: TODAY_PILL_RADIUS, overflow: 'hidden' },
});
