import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../../../theme/colors';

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
  TITLE_FONT_SIZE,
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
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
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
  title: { fontSize: TITLE_FONT_SIZE, fontWeight: '600', color: COLORS.black },
  subtitle: { fontSize: SUBTITLE_FONT_SIZE, color: COLORS.gray2 },
});
