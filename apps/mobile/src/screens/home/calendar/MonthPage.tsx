import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { BandLayer } from './BandLayer';
import { DAY_NUMBER_GAP, WEEK_GAP } from './calendarMetrics';
import type { DayCell } from './calendarTypes';
import { DayNumber } from './DayNumber';
import { MarkerLayer } from './MarkerLayer';
import type { Month } from './months';
import { createMonthWeeks, type CalendarData } from './monthWeeks';
import { WeekdayRow } from './WeekdayRow';

interface WeekProps {
  week: DayCell[];
  cellWidth: number;
}

function Week({ week, cellWidth }: WeekProps) {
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

interface Props extends Month, CalendarData {
  width: number;
}

export const MonthPage = memo(function MonthPage({ year, month, lanes, holidays, today, width }: Props) {
  const weeks = useMemo(
    () => createMonthWeeks({ year, month, lanes, holidays, today }),
    [year, month, lanes, holidays, today],
  );
  return (
    <View style={{ width }}>
      <WeekdayRow />
      {weeks.map((week) => (
        <Week key={week[0].key} week={week} cellWidth={width / week.length} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  week: { paddingBottom: WEEK_GAP },
  dayNumbers: { flexDirection: 'row', marginBottom: DAY_NUMBER_GAP },
});
