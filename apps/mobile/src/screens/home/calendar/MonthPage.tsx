import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BandLayer } from './BandLayer';
import { MONTH_LABEL_FONT_SIZE, MONTH_LABEL_PADDING, WEEK_GAP, DAY_NUMBER_GAP } from './calendarMetrics';
import type { DayCell, MonthPageData } from './calendarTypes';
import { DayNumber } from './DayNumber';
import { MarkerLayer } from './MarkerLayer';

function Week({ week, cellWidth }: { week: DayCell[]; cellWidth: number }) {
  return (
    <View style={styles.week}>
      <View style={styles.dayNumbers}>
        {week.map((day) => (
          <DayNumber key={day.key} day={day} />
        ))}
      </View>
      <View>
        <BandLayer week={week} cellWidth={cellWidth} />
        <MarkerLayer week={week} cellWidth={cellWidth} />
      </View>
    </View>
  );
}

type Props = { month: MonthPageData; width: number };

export const MonthPage = memo(function MonthPage({ month, width }: Props) {
  return (
    <View style={{ width }}>
      <Text style={styles.monthLabel}>{month.label}</Text>
      {month.weeks.map((week) => (
        <Week key={week[0].key} week={week} cellWidth={width / week.length} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  monthLabel: { fontSize: MONTH_LABEL_FONT_SIZE, fontWeight: '700', padding: MONTH_LABEL_PADDING },
  week: { paddingBottom: WEEK_GAP },
  dayNumbers: { flexDirection: 'row', marginBottom: DAY_NUMBER_GAP },
});
