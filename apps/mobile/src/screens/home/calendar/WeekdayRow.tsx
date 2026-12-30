import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import { WEEKDAY_FONT_SIZE, WEEKDAY_FONT_WEIGHT, WEEKDAY_GAP, WEEKDAY_HEIGHT } from './calendarMetrics';
import { isWeekend, WEEKDAY_LABELS } from './weekdays';

export function WeekdayRow() {
  return (
    <View style={styles.row}>
      {WEEKDAY_LABELS.map((label, weekday) => (
        <AppText key={weekday} style={[styles.weekday, isWeekend(weekday) && styles.weekend]}>
          {label}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: WEEKDAY_HEIGHT,
    marginBottom: WEEKDAY_GAP,
    WEEKDAY_HEIGHT,
  },
  weekday: {
    flex: 1,
    includeFontPadding: false,
    textAlign: 'center',
    fontFamily: FONTS.rubik,
    fontSize: WEEKDAY_FONT_SIZE,
    fontWeight: WEEKDAY_FONT_WEIGHT,
    color: COLORS.black,
  },
  weekend: { color: COLORS.gray2 },
});
