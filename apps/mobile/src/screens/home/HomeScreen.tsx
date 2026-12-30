import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, useAnimatedValue, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { CalendarDay } from '../../schedule/calendarDay';
import type { ScheduleData } from '../../schedule/scheduleData';
import { useToday } from '../../schedule/useToday';
import { COLORS } from '../../theme/colors';

import { Calendar } from './calendar/Calendar';
import { createLanes, type GameSetting } from './calendar/lanes';
import { calendarDayToMonth, getMonthKey, listMonths } from './calendar/months';
import { createSlideY, getBlankHeight } from './calendar/monthSlide';
import { SlidingDetail } from './dayDetail/SlidingDetail';
import { MonthTitle } from './header/MonthTitle';
import { CALENDAR_GAP, CONTENT_PADDING_VERTICAL } from './homeMetrics';
import { StationCard } from './stationCard/StationCard';

interface Props {
  data: ScheduleData;
  gameSettings: GameSetting[];
}

export function HomeScreen({ data, gameSettings }: Props) {
  const today = useToday(data.games);
  const lanes = useMemo(() => createLanes(data, gameSettings, today), [data, gameSettings, today]);
  const [visibleMonth, setVisibleMonth] = useState(() => calendarDayToMonth(today));
  const [settledMonth, setSettledMonth] = useState(visibleMonth);
  // 날짜를 누르기 전에는 null이며, 오늘을 선택한 것으로 보고 '오늘'이 바뀌면 따라감
  const [pressedDay, setPressedDay] = useState<CalendarDay | null>(null);
  const selectedDay = pressedDay ?? today;

  const { width } = useWindowDimensions();
  const months = useMemo(() => listMonths(lanes, today), [lanes, today]);
  const scrollX = useAnimatedValue(
    width * months.findIndex((month) => getMonthKey(month) === getMonthKey(visibleMonth)),
  );
  const slideY = useMemo(
    () => createSlideY(scrollX, months, lanes.length, width),
    [scrollX, months, lanes.length, width],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* 게임 전환 팝업이 화면 전체를 덮어야 해서 카드를 다른 View로 감싸지 않음 */}
      <ScrollView contentContainerStyle={styles.content}>
        <MonthTitle month={visibleMonth.month} />
        {/* key가 바뀌면 카드가 새로 만들어져, 날짜가 바뀔 때 마감이 가장 가까운 게임을 다시 고름(design-rules.md 역 표지 카드) */}
        <StationCard key={today} lanes={lanes} today={today} />
        <Calendar
          months={months}
          scrollX={scrollX}
          lanes={lanes}
          holidays={data.holidays}
          today={today}
          selectedDay={selectedDay}
          onSelectDay={setPressedDay}
          onVisibleMonthChange={setVisibleMonth}
          onMonthSettle={setSettledMonth}
        />
        <SlidingDetail
          lanes={lanes}
          day={selectedDay}
          slideY={slideY}
          blankHeight={getBlankHeight(settledMonth, lanes.length)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  content: { flexGrow: 1, paddingVertical: CONTENT_PADDING_VERTICAL, gap: CALENDAR_GAP },
});
