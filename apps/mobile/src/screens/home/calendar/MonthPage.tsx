import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { FONTS } from '../../../theme/fonts';

import { BandLayer } from './BandLayer';
import {
  DAY_NUMBER_GAP,
  MONTH_LABEL_FONT_SIZE,
  MONTH_LABEL_FONT_WEIGHT,
  MONTH_LABEL_PADDING,
  WEEK_GAP,
} from './calendarMetrics';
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
      <AppText style={styles.monthLabel}>{month}</AppText>
      <WeekdayRow />
      {weeks.map((week) => (
        <Week key={week[0].key} week={week} cellWidth={width / week.length} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  monthLabel: {
    fontFamily: FONTS.rubik,
    fontSize: MONTH_LABEL_FONT_SIZE,
    fontWeight: MONTH_LABEL_FONT_WEIGHT,
    padding: MONTH_LABEL_PADDING,
  },
  week: { paddingBottom: WEEK_GAP },
  dayNumbers: { flexDirection: 'row', marginBottom: DAY_NUMBER_GAP },
});
