import Svg, { G, Path, Rect } from 'react-native-svg';

import { COLORS } from '../../../theme/colors';

import {
  BADGE_FONT_SIZE,
  BADGE_NUMBER_HEIGHT,
  BADGE_ONE_SHIFT,
  BADGE_PADDING_HORIZONTAL,
  BADGE_PADDING_VERTICAL,
} from './dayDetailMetrics';
import { DIGIT_SHAPES, DIGIT_UNITS_PER_EM } from './digitShapes';

const HEIGHT = BADGE_NUMBER_HEIGHT + BADGE_PADDING_VERTICAL * 2;
const SCALE = BADGE_FONT_SIZE / DIGIT_UNITS_PER_EM;

interface Props {
  count: number;
}

// 배지와 숫자를 Svg 하나에 그려 어느 기기에서나 숫자가 같은 자리에 오게 함
export function CountBadge({ count }: Props) {
  let advance = 0;
  const digits = [...String(count)].map((digit) => {
    const shape = DIGIT_SHAPES[Number(digit)];
    const x = advance;
    advance += shape.advance;
    return { ...shape, x };
  });
  const first = digits[0];
  const last = digits[digits.length - 1];
  const inkCenter = ((first.left + last.x + last.right) / 2) * SCALE;

  const width = Math.max(HEIGHT, advance * SCALE + BADGE_PADDING_HORIZONTAL * 2); // 세로로 긴 모양이 되지 않게 함
  const left = width / 2 - inkCenter + (count === 1 ? BADGE_ONE_SHIFT : 0);

  return (
    <Svg width={width} height={HEIGHT}>
      <Rect width={width} height={HEIGHT} rx={HEIGHT / 2} fill={COLORS.gray} />
      <G transform={`translate(${left} ${BADGE_PADDING_VERTICAL + BADGE_NUMBER_HEIGHT}) scale(${SCALE})`}>
        {digits.map(({ path, x }, index) => (
          <Path key={index} d={path} transform={`translate(${x} 0)`} fill={COLORS.white} />
        ))}
      </G>
    </Svg>
  );
}
