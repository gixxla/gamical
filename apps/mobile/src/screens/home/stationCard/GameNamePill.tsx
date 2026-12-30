import { useRef } from 'react';
import { Pressable, StyleSheet, type HostInstance } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '../../../components/AppText';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import {
  PILL_CARET_GAP,
  PILL_CARET_HEIGHT,
  PILL_CARET_WIDTH,
  PILL_FONT_SIZE,
  PILL_FONT_WEIGHT,
  PILL_HEIGHT,
  PILL_WIDTH,
} from './stationCardMetrics';

// 화면 안에서 알약의 왼쪽 아래 위치
export interface PillPosition {
  left: number;
  bottom: number;
}

interface Props {
  name: string;
  color: string;
  // 없으면 누를 수 없고 아래 삼각형도 없음(design-rules.md 빈 화면)
  onPress?: (position: PillPosition) => void;
}

// ic-caret-down
function CaretDown() {
  return (
    <Svg width={PILL_CARET_WIDTH} height={PILL_CARET_HEIGHT} viewBox="0 0 10 7" preserveAspectRatio="none">
      <Path
        d="M1.23675 0C1.01084 0 0.789233 0.0583791 0.595999 0.168831C0.402764 0.279283 0.245282 0.437577 0.140646 0.62653C0.0360096 0.815482 -0.0117814 1.02787 0.0024601 1.24065C0.0167017 1.45342 0.0924318 1.65845 0.22143 1.83348L3.47763 6.2497C3.64851 6.4813 3.87619 6.67049 4.14126 6.80113C4.40634 6.93177 4.70095 7 5 7C5.29905 7 5.59366 6.93177 5.85874 6.80113C6.12381 6.67049 6.35149 6.4813 6.52237 6.2497L9.77857 1.83348C9.90751 1.65853 9.98323 1.45361 9.99752 1.24094C10.0118 1.02827 9.96413 0.81596 9.85964 0.627046C9.75515 0.438132 9.59785 0.279821 9.40479 0.169284C9.21174 0.0587467 8.9903 0 8.76448 0H1.23675Z"
        fill={COLORS.white}
      />
    </Svg>
  );
}

export function GameNamePill({ name, color, onPress }: Props) {
  const pillRef = useRef<HostInstance>(null);

  function handlePress() {
    pillRef.current?.measureInWindow((left, top, _width, height) => onPress?.({ left, bottom: top + height }));
  }

  return (
    <Pressable
      ref={pillRef}
      style={[styles.pill, { backgroundColor: color }]}
      disabled={onPress === undefined}
      hitSlop={(PILL_HEIGHT * 2) / 3}
      onPress={handlePress}
    >
      <AppText style={styles.name} numberOfLines={1}>
        {name}
      </AppText>
      {onPress && <CaretDown />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    width: PILL_WIDTH,
    height: PILL_HEIGHT,
    borderRadius: PILL_HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: PILL_CARET_GAP,
  },
  name: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: PILL_FONT_SIZE,
    fontWeight: PILL_FONT_WEIGHT,
    color: COLORS.white,
  },
});
