import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { colors } from '../../theme/colors';
import type { MonthPageData } from '../../screens/home/calendar/calendarTypes';
import { MonthPage } from '../../screens/home/calendar/MonthPage';
import { createMonths, type Density } from './fakeMonths';
import { recordFrames, type FrameStats } from './frameStats';

const MONTH_COUNT = 24;
const AUTO_SWIPE_INTERVAL_MS = 700;

const DENSITY_LABEL: Record<Density, string> = { normal: '보통', heavy: '가득' };

export function CalendarScrollCheckScreen() {
  const { width } = useWindowDimensions();
  const [density, setDensity] = useState<Density>('normal');
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<FrameStats | null>(null);
  const listRef = useRef<FlatList<MonthPageData>>(null);
  const cancelRunRef = useRef<(() => void) | null>(null);

  const months = useMemo(() => createMonths(MONTH_COUNT, density), [density]);

  useEffect(() => () => cancelRunRef.current?.(), []);

  const renderMonth = useCallback(
    ({ item }: { item: MonthPageData }) => <MonthPage month={item} width={width} />,
    [width],
  );
  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({ length: width, offset: width * index, index }),
    [width],
  );

  function toggleDensity() {
    listRef.current?.scrollToIndex({ index: 0, animated: false });
    setStats(null);
    setDensity(density === 'normal' ? 'heavy' : 'normal');
  }

  function startAutoSwipe() {
    setIsRunning(true);
    setStats(null);
    listRef.current?.scrollToIndex({ index: 0, animated: false });

    let index = 0;
    let stopRecording: (() => FrameStats) | null = null;
    const timer = setInterval(() => {
      stopRecording ??= recordFrames();
      index += 1;
      if (index < MONTH_COUNT) {
        listRef.current?.scrollToIndex({ index, animated: true });
        return;
      }
      clearInterval(timer);
      cancelRunRef.current = null;
      setStats(stopRecording());
      setIsRunning(false);
    }, AUTO_SWIPE_INTERVAL_MS);

    cancelRunRef.current = () => {
      clearInterval(timer);
      stopRecording?.();
    };
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <FlatList
          key={density}
          ref={listRef}
          data={months}
          renderItem={renderMonth}
          getItemLayout={getItemLayout}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          windowSize={5}
        />
      </ScrollView>
      <View style={styles.panel}>
        <Text>
          {stats
            ? `느린 프레임 ${stats.slowFrames}/${stats.frames} · 가장 긴 멈춤 ${stats.longestGapMs}ms`
            : isRunning
              ? '측정 중'
              : '측정 전'}
        </Text>
        <Text>{`${__DEV__ ? '개발 모드(판정 불가)' : '배포 모드'} · 일정 ${DENSITY_LABEL[density]}`}</Text>
        <View style={styles.buttons}>
          <Pressable style={styles.button} disabled={isRunning} onPress={toggleDensity}>
            <Text style={styles.buttonText}>보통/가득 전환</Text>
          </Pressable>
          <Pressable style={styles.button} disabled={isRunning} onPress={startAutoSwipe}>
            <Text style={styles.buttonText}>자동 넘기기</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingBottom: 48, backgroundColor: colors.surface },
  panel: { padding: 12, gap: 6 },
  buttons: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, padding: 12, alignItems: 'center', borderRadius: 8, backgroundColor: '#1A1A1A' },
  buttonText: { color: colors.surface },
});
