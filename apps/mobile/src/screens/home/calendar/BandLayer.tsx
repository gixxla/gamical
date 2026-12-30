import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { getBandFrame, mergeBandStates, type BandSegment } from './bandSegments';
import { BAND_HEIGHT, LANE_HEIGHT } from './calendarMetrics';
import type { DayCell } from './calendarTypes';

interface BandProps {
  segment: BandSegment;
  color: string;
  cellWidth: number;
}

function Band({ segment, color, cellWidth }: BandProps) {
  const fill = segment.isFade
    ? { backgroundImage: `linear-gradient(to right, ${color}, ${color}00)` }
    : { backgroundColor: color };
  return (
    <View
      style={[
        styles.band,
        getBandFrame(segment, cellWidth),
        fill,
        segment.hasRoundStart && styles.roundStart,
        segment.hasRoundEnd && styles.roundEnd,
      ]}
    />
  );
}

interface Props {
  week: DayCell[];
  cellWidth: number;
}

export const BandLayer = memo(function BandLayer({ week, cellWidth }: Props) {
  return week[0].lanes.map(({ color }, laneIndex) => (
    <View key={color} style={styles.lane}>
      {mergeBandStates(week.map((day) => day.lanes[laneIndex].bandState)).map((segment) => (
        <Band key={segment.firstColumn} segment={segment} color={color} cellWidth={cellWidth} />
      ))}
    </View>
  ));
});

const styles = StyleSheet.create({
  lane: { height: LANE_HEIGHT, justifyContent: 'flex-end' },
  band: { position: 'absolute', height: BAND_HEIGHT },
  roundStart: { borderTopLeftRadius: BAND_HEIGHT / 2, borderBottomLeftRadius: BAND_HEIGHT / 2 },
  roundEnd: { borderTopRightRadius: BAND_HEIGHT / 2, borderBottomRightRadius: BAND_HEIGHT / 2 },
});
