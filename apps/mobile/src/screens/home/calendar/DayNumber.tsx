import { StyleSheet, Text, View } from 'react-native';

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
  return (
    <View style={[styles.cell, day.isToday && styles.today]}>
      <Text style={[styles.number, { color: getTextColor(day) }]}>{day.day}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // 휴대폰의 글자 크기 설정이 달라도 숫자가 가운데에 오도록, lineHeight 대신 칸에서 가운데 정렬
  cell: { flex: 1, height: DAY_NUMBER_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  number: {
    includeFontPadding: false, // 안드로이드가 글자 위아래에 넣는 여백이 달라 숫자가 치우침
    fontFamily: FONTS.rubik,
    fontSize: DAY_NUMBER_FONT_SIZE,
    fontWeight: DAY_NUMBER_FONT_WEIGHT,
  },
  today: { backgroundColor: COLORS.gray4, borderRadius: TODAY_PILL_RADIUS },
});
