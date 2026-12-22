import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BandLayer } from './BandLayer';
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
  monthLabel: { fontSize: 24, fontWeight: '700', padding: 12 },
  week: { paddingBottom: 4 },
  dayNumbers: { flexDirection: 'row' },
});
