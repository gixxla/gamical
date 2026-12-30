import Svg from 'react-native-svg';

import type { ItemKind } from '../../../schedule/gameTimeline';
import { COLORS } from '../../../theme/colors';
import { END_MARKER_BORDER, END_MARKER_OUTLINE, START_MARKER_BORDER } from '../calendar/calendarMetrics';
import { Marker } from '../calendar/Marker';
import { MARKER_HEIGHT, MARKER_SHAPES } from '../calendar/markerShapes';

export type RailIconVariant = 'end' | 'start';

interface Props {
  kind: ItemKind;
  variant: RailIconVariant;
  color: string;
}

// 달력 마커와 같은 도형. end는 ic-*-end, start는 ic-*-outline-start
export function RailIcon({ kind, variant, color }: Props) {
  const outline = variant === 'end' ? END_MARKER_OUTLINE : START_MARKER_BORDER;
  const marker = { kind, x: outline, y: outline };
  return (
    <Svg width={MARKER_SHAPES[kind].width + outline * 2} height={MARKER_HEIGHT + outline * 2}>
      <Marker {...marker} color={color} outline={outline} />
      {variant === 'end' && (
        <Marker {...marker} color={COLORS.surface} outline={END_MARKER_OUTLINE - END_MARKER_BORDER} />
      )}
      <Marker {...marker} color={variant === 'end' ? color : COLORS.surface} />
    </Svg>
  );
}
