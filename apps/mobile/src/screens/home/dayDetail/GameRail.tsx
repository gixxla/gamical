import { StyleSheet } from 'react-native';
import Svg, { G, Rect } from 'react-native-svg';

import type { ItemKind } from '../../../schedule/gameTimeline';
import { COLORS } from '../../../theme/colors';
import { END_MARKER_BORDER, END_MARKER_OUTLINE, START_MARKER_BORDER } from '../calendar/calendarMetrics';
import { Marker } from '../calendar/Marker';
import { MARKER_HEIGHT, MARKER_SHAPES } from '../calendar/markerShapes';

import { RAIL_LINE_WIDTH, RAIL_WIDTH, ROW_HEIGHT } from './dayDetailMetrics';

export type RailVariant = 'end' | 'start';

interface RailIconProps {
  kind: ItemKind;
  variant: RailVariant;
  color: string;
  centerY: number;
}

// 달력 마커와 같은 도형. end는 ic-*-end, start는 ic-*-outline-start
function RailIcon({ kind, variant, color, centerY }: RailIconProps) {
  const marker = { kind, x: (RAIL_WIDTH - MARKER_SHAPES[kind].width) / 2, y: centerY - MARKER_HEIGHT / 2 };
  if (variant === 'start') {
    return (
      <G>
        <Marker {...marker} color={color} outline={START_MARKER_BORDER} />
        <Marker {...marker} color={COLORS.surface} />
      </G>
    );
  }
  return (
    <G>
      <Marker {...marker} color={color} outline={END_MARKER_OUTLINE} />
      <Marker {...marker} color={COLORS.surface} outline={END_MARKER_OUTLINE - END_MARKER_BORDER} />
      <Marker {...marker} color={color} />
    </G>
  );
}

interface Props {
  kinds: ItemKind[];
  variant: RailVariant;
  color: string;
}

// 한 게임의 아이콘과 연결선. 따로 배치하면 화면 픽셀에 맞춰 각각 반올림되어 가운데가 어긋나므로 Svg 하나에 그림
export function GameRail({ kinds, variant, color }: Props) {
  return (
    <Svg style={styles.rail} width={RAIL_WIDTH} height={ROW_HEIGHT * kinds.length}>
      {/* 첫 아이콘의 가운데부터 마지막 아이콘의 가운데까지. 일정이 하나면 높이가 0(design-rules.md 날짜 상세 목록) */}
      <Rect
        x={(RAIL_WIDTH - RAIL_LINE_WIDTH) / 2}
        y={ROW_HEIGHT / 2}
        width={RAIL_LINE_WIDTH}
        height={ROW_HEIGHT * (kinds.length - 1)}
        fill={color}
      />
      {kinds.map((kind, index) => (
        <RailIcon key={index} kind={kind} variant={variant} color={color} centerY={ROW_HEIGHT * (index + 0.5)} />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  rail: { position: 'absolute', top: 0, left: 0 },
});
