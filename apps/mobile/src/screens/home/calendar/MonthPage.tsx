import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { CalendarDay } from '../../../schedule/calendarDay';

import { BandLayer } from './BandLayer';
import { DAY_CELL_MIN_HEIGHT, DAY_NUMBER_HEIGHT, WEEK_GAP } from './calendarMetrics';
import type { DayCell } from './calendarTypes';
import { DayNumber } from './DayNumber';
import { MarkerLayer } from './MarkerLayer';
import type { Month } from './months';
import { createMonthWeeks, type CalendarData } from './monthWeeks';
import { WeekdayRow } from './WeekdayRow';

interface WeekProps {
  week: DayCell[];
  cellWidth: number;
  selectedDay: CalendarDay | null;
  onPressDay: (day: DayCell) => void;
}

function Week({ week, cellWidth, selectedDay, onPressDay }: WeekProps) {
  return (
    <View style={styles.week}>
      <View style={styles.days}>
        {week.map((day) => (
          <DayNumber
            key={day.key}
            day={day}
            isSelected={day.calendarDay === selectedDay && !day.isOutside}
            onPress={onPressDay}
          />
        ))}
      </View>
      <View style={styles.lanes}>
        <BandLayer week={week} cellWidth={cellWidth} />
        <MarkerLayer week={week} cellWidth={cellWidth} />
      </View>
    </View>
  );
}

interface Props extends Month, CalendarData {
  width: number;
  // 이 달의 날짜가 아니면 null. 날짜를 골라도 관계없는 달은 다시 그리지 않기 위함(tech-decisions.md ADR-023)
  selectedDay: CalendarDay | null;
  onPressDay: (day: DayCell) => void;
}

export const MonthPage = memo(function MonthPage({
  year,
  month,
  lanes,
  holidays,
  today,
  width,
  selectedDay,
  onPressDay,
}: Props) {
  const weeks = useMemo(
    () => createMonthWeeks({ year, month, lanes, holidays, today }),
    [year, month, lanes, holidays, today],
  );
  return (
    <View style={{ width }}>
      <WeekdayRow />
      {weeks.map((week) => (
        <Week
          key={week[0].key}
          week={week}
          cellWidth={width / week.length}
          selectedDay={selectedDay}
          onPressDay={onPressDay}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  week: { minHeight: DAY_CELL_MIN_HEIGHT, marginBottom: WEEK_GAP },
  days: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  lanes: { marginTop: DAY_NUMBER_HEIGHT, pointerEvents: 'none' },
});
