import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { COLORS } from '../../../theme/colors';

import { ARROW_HEIGHT, ARROW_TOUCH_PADDING, ARROW_WIDTH, CAPSULE_HEIGHT, CAPSULE_MARGIN } from './stationCardMetrics';

// ic-chevron-left-small, ic-chevron-right-small
const ARROW_PATHS = {
  left: 'M3.75 0.75L0.75 3.75L3.75 6.75',
  right: 'M0.75 0.75L3.75 3.75L0.75 6.75',
};

const ARROW_LABELS = { left: '이전 일정', right: '다음 일정' };

interface Props {
  side: 'left' | 'right';
  onPress: () => void;
}

export function PageArrow({ side, onPress }: Props) {
  return (
    <Pressable
      style={[styles.arrow, side === 'left' ? styles.left : styles.right]}
      hitSlop={ARROW_TOUCH_PADDING}
      accessibilityRole="button"
      accessibilityLabel={ARROW_LABELS[side]}
      onPress={onPress}
    >
      <Svg width={ARROW_WIDTH} height={ARROW_HEIGHT} viewBox="0 0 5 8">
        <Path
          d={ARROW_PATHS[side]}
          fill="none"
          stroke={COLORS.white}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  arrow: {
    position: 'absolute',
    width: CAPSULE_MARGIN,
    height: CAPSULE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  left: { left: 0 },
  right: { right: 0 },
});
