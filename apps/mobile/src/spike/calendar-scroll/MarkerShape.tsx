import Svg, { Circle, Path } from 'react-native-svg';

import type { MarkerKind } from './fakeMonths';

const HEART_PATH = 'M12 21 C5 15 2 12 2 8 A5 5 0 0 1 12 6 A5 5 0 0 1 22 8 C22 12 19 15 12 21 Z';

type Props = { kind: MarkerKind; color: string; size: number };

export function MarkerShape({ kind, color, size }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {kind === 'pickup' && <Circle cx={12} cy={12} r={10} fill={color} />}
      {kind === 'event' && <Path d="M12 1 L23 12 L12 23 L1 12 Z" fill={color} />}
      {kind === 'cycle' && <Path d={HEART_PATH} fill={color} />}
    </Svg>
  );
}
