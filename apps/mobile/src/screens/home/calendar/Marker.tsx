import { Path } from 'react-native-svg';

import { MARKER_SIZE } from './calendarMetrics';
import type { MarkerKind } from './calendarTypes';

const VIEW_BOX_SIZE = 24;

// 피그마 아이콘을 받기 전까지 쓰는 임시 도형
const MARKER_PATHS: Record<MarkerKind, string> = {
  pickup: 'M2 12 A10 10 0 1 0 22 12 A10 10 0 1 0 2 12 Z',
  event: 'M12 1 L23 12 L12 23 L1 12 Z',
  cycle: 'M12 21 C5 15 2 12 2 8 A5 5 0 0 1 12 6 A5 5 0 0 1 22 8 C22 12 19 15 12 21 Z',
};

type Props = { kind: MarkerKind; color: string; x: number; y: number };

export function Marker({ kind, color, x, y }: Props) {
  const scale = MARKER_SIZE / VIEW_BOX_SIZE;
  return <Path d={MARKER_PATHS[kind]} fill={color} transform={`translate(${x} ${y}) scale(${scale})`} />;
}
