import { useCallback, useMemo } from 'react';
import { FlatList, useWindowDimensions, type ListRenderItem } from 'react-native';

import { MonthPage } from './MonthPage';
import { calendarDayToMonth, getMonthKey, listMonths, type Month } from './months';
import type { CalendarData } from './monthWeeks';

// 보이는 달과 앞뒤 두 달(tech-decisions.md ADR-023)
const RENDERED_MONTHS = 5;

export function Calendar({ lanes, holidays, today }: CalendarData) {
  const { width } = useWindowDimensions();
  const months = useMemo(() => listMonths(lanes, today), [lanes, today]);
  const todayMonthKey = getMonthKey(calendarDayToMonth(today));

  const renderMonth: ListRenderItem<Month> = useCallback(
    ({ item }) => <MonthPage {...item} lanes={lanes} holidays={holidays} today={today} width={width} />,
    [lanes, holidays, today, width],
  );

  return (
    <FlatList
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      data={months}
      keyExtractor={getMonthKey}
      renderItem={renderMonth}
      getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      initialScrollIndex={months.findIndex((month) => getMonthKey(month) === todayMonthKey)}
      initialNumToRender={1}
      windowSize={RENDERED_MONTHS}
    />
  );
}
