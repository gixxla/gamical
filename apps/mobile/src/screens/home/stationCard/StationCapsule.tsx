import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import type { Countdown } from './countdown';
import { CountdownText } from './CountdownText';
import {
  CAPSULE_BORDER,
  CAPSULE_CONTENT_GAP,
  CAPSULE_HEIGHT,
  CAPSULE_MARGIN,
  CAPSULE_PADDING,
  COUNTDOWN_FONT_SIZE,
  SUBTITLE_FONT_SIZE,
  SUBTITLE_FONT_WEIGHT,
  TITLE_FONT_SIZE,
  TITLE_FONT_WEIGHT,
  TITLE_SUBTITLE_GAP,
} from './stationCardMetrics';

interface Props {
  color: string;
  pill: ReactNode;
  title: string;
  subtitle: string;
  countdown?: Countdown | null;
}

export function StationCapsule({ color, pill, title, subtitle, countdown }: Props) {
  return (
    <View style={[styles.capsule, { borderColor: color }]}>
      {pill}
      <View style={styles.texts}>
        <AppText style={styles.title} numberOfLines={1}>
          {title}
        </AppText>
        <AppText style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      {countdown && <CountdownText countdown={countdown} fontSize={COUNTDOWN_FONT_SIZE} />}
    </View>
  );
}

const styles = StyleSheet.create({
  capsule: {
    height: CAPSULE_HEIGHT,
    marginHorizontal: CAPSULE_MARGIN,
    paddingHorizontal: CAPSULE_PADDING,
    borderWidth: CAPSULE_BORDER,
    borderRadius: CAPSULE_HEIGHT / 2,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: CAPSULE_CONTENT_GAP,
  },
  texts: { flex: 1, gap: TITLE_SUBTITLE_GAP },
  title: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: TITLE_FONT_SIZE,
    fontWeight: TITLE_FONT_WEIGHT,
    color: COLORS.black,
  },
  subtitle: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: SUBTITLE_FONT_SIZE,
    fontWeight: SUBTITLE_FONT_WEIGHT,
    color: COLORS.gray2,
  },
});
