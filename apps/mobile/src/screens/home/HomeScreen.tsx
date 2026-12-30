import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import type { ScheduleData } from '../../schedule/scheduleData';
import { useToday } from '../../schedule/useToday';
import { colors } from '../../theme/colors';
import { Calendar } from './calendar/Calendar';
import { createLanes, type GameSetting } from './calendar/lanes';

// 상태 표시줄과 겹치지 않게 두는 임시 여백
const SCREEN_TOP_PADDING = 60;

type Props = { data: ScheduleData; gameSettings: GameSetting[] };

export function HomeScreen({ data, gameSettings }: Props) {
  const today = useToday(data.games);
  const lanes = useMemo(() => createLanes(data, gameSettings, today), [data, gameSettings, today]);

  return (
    <View style={styles.container}>
      <Calendar lanes={lanes} holidays={data.holidays} today={today} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: SCREEN_TOP_PADDING, backgroundColor: colors.surface },
});
