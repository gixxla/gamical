import { memo, useCallback, useMemo } from 'react';
import {
  FlatList,
  useWindowDimensions,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { MonthPage } from './MonthPage';
import { calendarDayToMonth, getMonthKey, listMonths, type Month } from './months';
import type { CalendarData } from './monthWeeks';

// 보이는 달과 앞뒤 두 달(tech-decisions.md ADR-023)
const RENDERED_MONTHS = 5;

interface Props extends CalendarData {
  // 화면을 절반 넘게 차지하는 달. 넘기는 동안 여러 번 부름
  onVisibleMonthChange: (month: number) => void;
}

export const Calendar = memo(function Calendar({ lanes, holidays, today, onVisibleMonthChange }: Props) {
  const { width } = useWindowDimensions();
  const months = useMemo(() => listMonths(lanes, today), [lanes, today]);
  const todayMonthKey = getMonthKey(calendarDayToMonth(today));

  const renderMonth: ListRenderItem<Month> = useCallback(
    ({ item }) => <MonthPage {...item} lanes={lanes} holidays={holidays} today={today} width={width} />,
    [lanes, holidays, today, width],
  );

  function handleScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    // 끝에서 더 당기면 범위를 벗어나므로 해당하는 달이 없을 수 있음
    const visibleMonth = months[Math.round(nativeEvent.contentOffset.x / width)];
    if (visibleMonth !== undefined) onVisibleMonthChange(visibleMonth.month);
  }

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
      scrollEventThrottle={16}
      onScroll={handleScroll}
    />
  );
});
