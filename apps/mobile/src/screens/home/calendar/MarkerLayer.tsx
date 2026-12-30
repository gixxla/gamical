import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Svg from 'react-native-svg';

import { LANE_HEIGHT, MARKER_LAYER_OVERFLOW } from './calendarMetrics';
import type { DayCell } from './calendarTypes';
import { DayMarkers } from './DayMarkers';

interface Props {
  week: DayCell[];
  cellWidth: number;
}

// 안드로이드의 react-native-svg는 Svg마다 비트맵을 만드므로 한 주에 하나만 사용(tech-decisions.md ADR-023)
export const MarkerLayer = memo(function MarkerLayer({ week, cellWidth }: Props) {
  return (
    <Svg
      style={styles.layer}
      width={cellWidth * week.length}
      height={LANE_HEIGHT * week[0].lanes.length + MARKER_LAYER_OVERFLOW}
    >
      {week.map((day, column) =>
        day.lanes.map((lane, laneIndex) => (
          <DayMarkers
            key={`${day.key}-${lane.color}`}
            lane={lane}
            centerX={(column + 0.5) * cellWidth}
            top={laneIndex * LANE_HEIGHT}
          />
        )),
      )}
    </Svg>
  );
});

const styles = StyleSheet.create({
  layer: { position: 'absolute', top: 0 },
});
