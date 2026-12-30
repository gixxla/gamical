import { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  useWindowDimensions,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import type { CalendarDay } from '../../../schedule/calendarDay';

import { getMonthHeight } from './calendarMetrics';
import type { DayCell } from './calendarTypes';
import { MonthPage } from './MonthPage';
import { calendarDayToMonth, getMonthKey, listMonths, listMonthsInView, type Month } from './months';
import { countWeeks, type CalendarData } from './monthWeeks';

// 보이는 달과 앞뒤 두 달(tech-decisions.md ADR-023)
const RENDERED_MONTHS = 5;

interface Props extends CalendarData {
  selectedDay: CalendarDay;
  onSelectDay: (day: CalendarDay) => void;
  // 화면을 절반 넘게 차지하는 달. 넘기는 동안 여러 번 부름
  onVisibleMonthChange: (month: number) => void;
}

export const Calendar = memo(function Calendar({
  lanes,
  holidays,
  today,
  selectedDay,
  onSelectDay,
  onVisibleMonthChange,
}: Props) {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Month>>(null);
  const months = useMemo(() => listMonths(lanes, today), [lanes, today]);
  const todayMonthKey = getMonthKey(calendarDayToMonth(today));
  const selectedMonthKey = getMonthKey(calendarDayToMonth(selectedDay));
  const [weekCount, setWeekCount] = useState(() => countWeeks(calendarDayToMonth(today)));

  const handlePressDay = useCallback(
    ({ calendarDay, isOutside }: DayCell) => {
      if (isOutside) {
        const monthKey = getMonthKey(calendarDayToMonth(calendarDay));
        const index = months.findIndex((month) => getMonthKey(month) === monthKey);
        // 일정이 있는 범위 밖이라 넘어갈 수 없는 달
        if (index === -1) return;
        listRef.current?.scrollToIndex({ index });
      }
      onSelectDay(calendarDay);
    },
    [months, onSelectDay],
  );

  const renderMonth: ListRenderItem<Month> = useCallback(
    ({ item }) => (
      <MonthPage
        {...item}
        lanes={lanes}
        holidays={holidays}
        today={today}
        width={width}
        selectedDay={getMonthKey(item) === selectedMonthKey ? selectedDay : null}
        onPressDay={handlePressDay}
      />
    ),
    [lanes, holidays, today, width, selectedDay, selectedMonthKey, handlePressDay],
  );

  function handleScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    const position = nativeEvent.contentOffset.x / width;
    // 끝에서 더 당기면 범위를 벗어나므로 해당하는 달이 없을 수 있음
    const visibleMonth = months[Math.round(position)];
    if (visibleMonth !== undefined) onVisibleMonthChange(visibleMonth.month);
    // 넘기는 동안에는 두 달 중 긴 쪽에 맞춰 마지막 주가 잘리지 않게 함
    const weekCounts = listMonthsInView(months, position).map(countWeeks);
    if (weekCounts.length > 0) setWeekCount(Math.max(...weekCounts));
  }

  return (
    <FlatList
      ref={listRef}
      style={[styles.list, { height: getMonthHeight(weekCount, lanes.length) }]}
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
      onMomentumScrollEnd={handleScroll} // 마지막 onScroll이 생략돼도 멈춘 달의 높이로 맞춤
    />
  );
});

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
});
