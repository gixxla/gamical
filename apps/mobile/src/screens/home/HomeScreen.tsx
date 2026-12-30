import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ScheduleData } from '../../schedule/scheduleData';
import { useToday } from '../../schedule/useToday';
import { COLORS } from '../../theme/colors';

import { Calendar } from './calendar/Calendar';
import { createLanes, type GameSetting } from './calendar/lanes';
import { StationCard } from './stationCard/StationCard';

interface Props {
  data: ScheduleData;
  gameSettings: GameSetting[];
}

export function HomeScreen({ data, gameSettings }: Props) {
  const today = useToday(data.games);
  const lanes = useMemo(() => createLanes(data, gameSettings, today), [data, gameSettings, today]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StationCard lanes={lanes} today={today} />
      <Calendar lanes={lanes} holidays={data.holidays} today={today} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
});
