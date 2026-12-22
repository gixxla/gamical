import { Circle, G, Rect } from 'react-native-svg';

import { colors } from '../../../theme/colors';
import {
  CAPSULE_BORDER,
  CAPSULE_HEIGHT,
  CAPSULE_PADDING,
  LANE_HEIGHT,
  MARKER_GAP,
  MARKER_SIZE,
  MULTIPLE_DOT_SIZE,
} from './calendarMetrics';
import type { LaneCell, MarkerKind } from './calendarTypes';
import { Marker } from './Marker';

const MARKER_Y = (LANE_HEIGHT - MARKER_SIZE) / 2;
const CAPSULE_Y = (LANE_HEIGHT - CAPSULE_HEIGHT) / 2;

function rowWidth(count: number) {
  return count === 0 ? 0 : count * MARKER_SIZE + (count - 1) * MARKER_GAP;
}

function capsuleWidth(count: number) {
  return count === 0 ? 0 : rowWidth(count) + CAPSULE_PADDING * 2;
}

type MarkerRowProps = { kinds: MarkerKind[]; color: string; x: number };

function MarkerRow({ kinds, color, x }: MarkerRowProps) {
  return kinds.map((kind, index) => (
    <Marker key={kind} kind={kind} color={color} x={x + index * (MARKER_SIZE + MARKER_GAP)} y={MARKER_Y} />
  ));
}

type EndCapsuleProps = { kinds: MarkerKind[]; color: string; x: number; hasMultiple: boolean };

function EndCapsule({ kinds, color, x, hasMultiple }: EndCapsuleProps) {
  const width = capsuleWidth(kinds.length);
  return (
    <>
      <Rect
        x={x + CAPSULE_BORDER / 2}
        y={CAPSULE_Y + CAPSULE_BORDER / 2}
        width={width - CAPSULE_BORDER}
        height={CAPSULE_HEIGHT - CAPSULE_BORDER}
        rx={(CAPSULE_HEIGHT - CAPSULE_BORDER) / 2}
        fill={colors.surface}
        stroke={color}
        strokeWidth={CAPSULE_BORDER}
      />
      <MarkerRow kinds={kinds} color={color} x={x + CAPSULE_PADDING} />
      {hasMultiple && <Circle cx={x + width - CAPSULE_PADDING} cy={MARKER_Y} r={MULTIPLE_DOT_SIZE / 2} fill={color} />}
    </>
  );
}

type Props = { lane: LaneCell; centerX: number; top: number };

export function DayMarkers({ lane, centerX, top }: Props) {
  const { starts, ends, color, hasMultipleEnds } = lane;
  if (starts.length === 0 && ends.length === 0) return null;

  const gap = starts.length > 0 && ends.length > 0 ? MARKER_GAP : 0;
  const capsuleX = rowWidth(starts.length) + gap;
  const totalWidth = capsuleX + capsuleWidth(ends.length);

  return (
    <G transform={`translate(${centerX - totalWidth / 2} ${top})`}>
      <MarkerRow kinds={starts} color={colors.surface} x={0} />
      {ends.length > 0 && <EndCapsule kinds={ends} color={color} x={capsuleX} hasMultiple={hasMultipleEnds} />}
    </G>
  );
}
