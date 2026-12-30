import { Path } from 'react-native-svg';

import type { ItemKind } from '../../../schedule/gameTimeline';

import { MARKER_SHAPES } from './markerShapes';

// outline은 도형 바깥으로 넓히는 두께
interface Props {
  kind: ItemKind;
  color: string;
  x: number;
  y: number;
  outline?: number;
}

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
