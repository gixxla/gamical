import { StyleSheet, View } from 'react-native';

import { DOT_GAP, DOT_SIZE, INACTIVE_DOT_OPACITY } from './stationCardMetrics';

interface Props {
  pageCount: number;
  pageIndex: number;
  color: string;
}

export function PageIndicator({ pageCount, pageIndex, color }: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length: pageCount }, (_, index) => (
        <View key={index} style={[styles.dot, { backgroundColor: color }, index !== pageIndex && styles.inactive]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: DOT_GAP },
  dot: { width: DOT_SIZE, height: DOT_SIZE, borderRadius: DOT_SIZE / 2 },
  inactive: { opacity: INACTIVE_DOT_OPACITY },
});
