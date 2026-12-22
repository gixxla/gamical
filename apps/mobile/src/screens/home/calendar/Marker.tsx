import { Path } from 'react-native-svg';

import type { MarkerKind } from './calendarTypes';
import { MARKER_SHAPES } from './markerShapes';

// outline은 도형 바깥으로 넓히는 두께
type Props = { kind: MarkerKind; color: string; x: number; y: number; outline?: number };

export function Marker({ kind, color, x, y, outline = 0 }: Props) {
  return (
    <Path
      d={MARKER_SHAPES[kind].path}
      fill={color}
      stroke={outline > 0 ? color : undefined}
      strokeWidth={outline * 2}
      transform={`translate(${x} ${y})`}
    />
  );
}
