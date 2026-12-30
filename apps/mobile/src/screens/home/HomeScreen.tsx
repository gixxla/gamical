import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { calendarDayToDate } from '../../schedule/calendarDay';
import type { ScheduleData } from '../../schedule/scheduleData';
import { useToday } from '../../schedule/useToday';
import { COLORS } from '../../theme/colors';

import { Calendar } from './calendar/Calendar';
import { createLanes, type GameSetting } from './calendar/lanes';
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
  const [visibleMonth, setVisibleMonth] = useState(() => calendarDayToDate(today).month);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.calendar}>
        <MonthTitle month={visibleMonth} />
        {/* key가 바뀌면 카드가 새로 만들어져, 날짜가 바뀔 때 마감이 가장 가까운 게임을 다시 고름(design-rules.md 역 표지 카드) */}
        <StationCard key={today} lanes={lanes} today={today} />
        <Calendar lanes={lanes} holidays={data.holidays} today={today} onVisibleMonthChange={setVisibleMonth} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface, paddingVertical: CONTENT_PADDING_VERTICAL },
  calendar: { flex: 1, gap: CALENDAR_GAP },
});
