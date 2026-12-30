import { StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../../../theme/colors';

import { WEEKDAY_FONT_SIZE, WEEKDAY_GAP } from './calendarMetrics';
import { isWeekend, WEEKDAY_LABELS } from './weekdays';

export function WeekdayRow() {
  return (
    <View style={styles.row}>
      {WEEKDAY_LABELS.map((label, weekday) => (
        <Text key={weekday} style={[styles.weekday, isWeekend(weekday) && styles.weekend]}>
          {label}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: WEEKDAY_GAP },
  weekday: { flex: 1, textAlign: 'center', fontSize: WEEKDAY_FONT_SIZE, fontWeight: '600', color: COLORS.black },
  weekend: { color: COLORS.gray2 },
});
