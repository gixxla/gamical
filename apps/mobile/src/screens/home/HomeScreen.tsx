import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { calendarDayToDate, type CalendarDay } from '../../schedule/calendarDay';
import type { ScheduleData } from '../../schedule/scheduleData';
import { useToday } from '../../schedule/useToday';
import { COLORS } from '../../theme/colors';

import { Calendar } from './calendar/Calendar';
import { createLanes, type GameSetting } from './calendar/lanes';
import { DayDetail } from './dayDetail/DayDetail';
import { MonthTitle } from './header/MonthTitle';
import { CALENDAR_GAP, CONTENT_GAP, CONTENT_PADDING_VERTICAL } from './homeMetrics';
import { StationCard } from './stationCard/StationCard';

interface Props {
  data: ScheduleData;
  gameSettings: GameSetting[];
}

export function HomeScreen({ data, gameSettings }: Props) {
  const today = useToday(data.games);
  const lanes = useMemo(() => createLanes(data, gameSettings, today), [data, gameSettings, today]);
  const [visibleMonth, setVisibleMonth] = useState(() => calendarDayToDate(today).month);
  // 날짜를 누르기 전에는 null이며, 오늘을 선택한 것으로 보고 '오늘'이 바뀌면 따라감
  const [pressedDay, setPressedDay] = useState<CalendarDay | null>(null);
  const selectedDay = pressedDay ?? today;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* 게임 전환 팝업이 화면 전체를 덮어야 해서 카드를 다른 View로 감싸지 않음 */}
      <ScrollView contentContainerStyle={styles.content}>
        <MonthTitle month={visibleMonth} />
        {/* key가 바뀌면 카드가 새로 만들어져, 날짜가 바뀔 때 마감이 가장 가까운 게임을 다시 고름(design-rules.md 역 표지 카드) */}
        <StationCard key={today} lanes={lanes} today={today} />
        <Calendar
          lanes={lanes}
          holidays={data.holidays}
          today={today}
          selectedDay={selectedDay}
          onSelectDay={setPressedDay}
          onVisibleMonthChange={setVisibleMonth}
        />
        <View style={styles.dayDetail}>
          <DayDetail lanes={lanes} day={selectedDay} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  content: { flexGrow: 1, paddingVertical: CONTENT_PADDING_VERTICAL, gap: CALENDAR_GAP },
  dayDetail: { marginTop: CONTENT_GAP - CALENDAR_GAP },
});
