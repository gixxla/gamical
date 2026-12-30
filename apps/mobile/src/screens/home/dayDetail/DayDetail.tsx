import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import type { CalendarDay } from '../../../schedule/calendarDay';
import { formatFullDate } from '../../../schedule/dateText';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';
import type { Lane } from '../calendar/lanes';

import {
  DATE_FONT_SIZE,
  DATE_FONT_WEIGHT,
  DATE_SECTION_GAP,
  DETAIL_PADDING,
  EMPTY_FONT_SIZE,
  EMPTY_FONT_WEIGHT,
  SECTION_GAP,
} from './dayDetailMetrics';
import { findEndingItems, findStartingItems } from './dayItems';
import { DetailSection } from './DetailSection';

interface Props {
  lanes: Lane[];
  day: CalendarDay;
}

function getEmptyMessage(lanes: Lane[], itemGroupCount: number) {
  if (lanes.length === 0) return '플레이하는 게임이 없어요.';
  return itemGroupCount === 0 ? '이날 시작하거나 종료하는 일정이 없어요.' : null;
}

export const DayDetail = memo(function DayDetail({ lanes, day }: Props) {
  const ending = findEndingItems(lanes, day);
  const starting = findStartingItems(lanes, day);
  const emptyMessage = getEmptyMessage(lanes, ending.length + starting.length);

  return (
    <View style={styles.container}>
      <AppText style={styles.date}>{formatFullDate(day)}</AppText>
      <View style={styles.sections}>
        <DetailSection title="오늘 종료" groups={ending} variant="end" />
        <DetailSection title="오늘 시작" groups={starting} variant="start" />
        {emptyMessage && <AppText style={styles.empty}>{emptyMessage}</AppText>}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { paddingHorizontal: DETAIL_PADDING, gap: DATE_SECTION_GAP },
  date: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: DATE_FONT_SIZE,
    fontWeight: DATE_FONT_WEIGHT,
    color: COLORS.black,
  },
  sections: { gap: SECTION_GAP },
  empty: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: EMPTY_FONT_SIZE,
    fontWeight: EMPTY_FONT_WEIGHT,
    color: COLORS.gray2,
  },
});
