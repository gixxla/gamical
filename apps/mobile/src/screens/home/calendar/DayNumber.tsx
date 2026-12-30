import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { formatFullDate } from '../../../schedule/dateText';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import { DAY_NUMBER_FONT_SIZE, DAY_NUMBER_FONT_WEIGHT, DAY_NUMBER_HEIGHT, DAY_PILL_RADIUS } from './calendarMetrics';
import type { DayCell } from './calendarTypes';

const TEXT_COLOR = { weekday: COLORS.black, offday: COLORS.gray2, outside: COLORS.gray4, selected: COLORS.white };

function getTextColor(day: DayCell, isSelected: boolean) {
  if (isSelected) return TEXT_COLOR.selected;
  if (day.isOutside) return TEXT_COLOR.outside;
  return day.isOffday ? TEXT_COLOR.offday : TEXT_COLOR.weekday;
}

interface Props {
  day: DayCell;
  isSelected: boolean;
  onPress: (day: DayCell) => void;
}

// 숫자는 위쪽에 있지만, 띠와 마커를 눌러도 선택되도록 누르는 영역은 날짜 칸 전체
export const DayNumber = memo(function DayNumber({ day, isSelected, onPress }: Props) {
  return (
    <Pressable
      style={styles.cell}
      accessibilityRole="button"
      accessibilityLabel={formatFullDate(day.calendarDay)}
      accessibilityState={{ selected: isSelected }}
      onPress={() => onPress(day)}
    >
      {/* 안드로이드는 배경 없는 View를 생략했다가 배경색이 생길 때 모서리 값 없이 새로 만듦. collapsable로 생략을 막음(react-native#52415) */}
      <View collapsable={false} style={[styles.pill, day.isToday && styles.today, isSelected && styles.selected]}>
        <AppText style={[styles.number, { color: getTextColor(day, isSelected) }]}>{day.day}</AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  cell: { flex: 1 },
  pill: {
    height: DAY_NUMBER_HEIGHT,
    borderRadius: DAY_PILL_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    includeFontPadding: false, // 안드로이드가 글자 위아래에 넣는 여백이 달라 숫자가 치우침
    fontFamily: FONTS.rubik,
    fontSize: DAY_NUMBER_FONT_SIZE,
    fontWeight: DAY_NUMBER_FONT_WEIGHT,
  },
  today: { backgroundColor: COLORS.gray4 },
  selected: { backgroundColor: COLORS.accent },
});
