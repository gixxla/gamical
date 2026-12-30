import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '../../../components/AppText';
import { Caret } from '../../../components/Caret';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import {
  PILL_CARET_GAP,
  PILL_CARET_HEIGHT,
  PILL_CARET_WIDTH,
  PILL_FONT_SIZE,
  PILL_FONT_WEIGHT,
  PILL_HEIGHT,
  PILL_PADDING,
} from './stationCardMetrics';

interface Props {
  name: string;
  color: string;
  // 없으면 누를 수 없고 아래 삼각형도 없음(design-rules.md 빈 화면)
  onPress?: () => void;
}

export function GameNamePill({ name, color, onPress }: Props) {
  return (
    <Pressable
      style={[styles.pill, { backgroundColor: color }]}
      disabled={onPress === undefined}
      hitSlop={(PILL_HEIGHT * 2) / 3}
      onPress={onPress}
    >
      <AppText style={styles.name} numberOfLines={1}>
        {name}
      </AppText>
      {onPress && <Caret direction="down" width={PILL_CARET_WIDTH} height={PILL_CARET_HEIGHT} color={COLORS.white} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: PILL_HEIGHT,
    paddingHorizontal: PILL_PADDING,
    borderRadius: PILL_HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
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
