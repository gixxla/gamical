import { memo, useCallback, useMemo, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  useWindowDimensions,
  type FlatList,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import type { CalendarDay } from '../../../schedule/calendarDay';

import type { DayCell } from './calendarTypes';
import { MonthPage } from './MonthPage';
import { calendarDayToMonth, getMonthKey, type Month } from './months';
import { getCalendarHeight } from './monthSlide';
import type { CalendarData } from './monthWeeks';

// 보이는 달과 앞뒤 두 달(tech-decisions.md ADR-023)
const RENDERED_MONTHS = 5;

interface Props extends CalendarData {
  months: Month[];
  // 달력을 가로로 넘긴 거리
  scrollX: Animated.Value;
  selectedDay: CalendarDay;
  onSelectDay: (day: CalendarDay) => void;
  // 화면을 절반 넘게 차지하는 달. 넘기는 동안 여러 번 부름
  onVisibleMonthChange: (month: Month) => void;
  // 넘기기가 끝나고 멈춘 달
  onMonthSettle: (month: Month) => void;
}

export const Calendar = memo(function Calendar({
  months,
  scrollX,
  lanes,
  holidays,
  today,
  selectedDay,
  onSelectDay,
  onVisibleMonthChange,
  onMonthSettle,
}: Props) {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Month>>(null);
  const todayMonthKey = getMonthKey(calendarDayToMonth(today));
  const selectedMonthKey = getMonthKey(calendarDayToMonth(selectedDay));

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

  const notifyMonth = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>, onMonth: (month: Month) => void) => {
      // 끝에서 더 당기면 범위를 벗어나므로 해당하는 달이 없을 수 있음
      const month = months[Math.round(nativeEvent.contentOffset.x / width)];
      if (month !== undefined) onMonth(month);
    },
    [months, width],
  );

  // 상세 목록이 끊기지 않고 따라오도록, 넘긴 거리는 JS를 거치지 않고 네이티브에서 바로 전달
  const handleScroll = useMemo(
    () =>
      Animated.event<NativeScrollEvent>([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
        listener: (event) => notifyMonth(event, onVisibleMonthChange),
      }),
    [scrollX, notifyMonth, onVisibleMonthChange],
  );

  return (
    <Animated.FlatList
      ref={listRef}
      style={[styles.list, { height: getCalendarHeight(lanes.length) }]}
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
      onMomentumScrollEnd={(event) => notifyMonth(event, onMonthSettle)}
    />
  );
});

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
});
