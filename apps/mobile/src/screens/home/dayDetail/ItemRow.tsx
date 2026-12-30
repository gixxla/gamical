import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import type { ItemKind } from '../../../schedule/gameTimeline';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import {
  NAME_FONT_SIZE,
  NAME_FONT_WEIGHT,
  NAME_SUBTITLE_GAP,
  RAIL_TEXT_GAP,
  RAIL_WIDTH,
  ROW_HEIGHT,
  SUBTITLE_FONT_SIZE,
  SUBTITLE_FONT_WEIGHT,
  TEXT_TIME_GAP,
  TIME_FONT_SIZE,
  TIME_FONT_WEIGHT,
  TIME_LABEL_GAP,
  TIME_WITH_DATE_FONT_WEIGHT,
} from './dayDetailMetrics';
import { RailIcon, type RailIconVariant } from './RailIcon';

const HANGUL_PATTERN = /[가-힣]/;

interface Props {
  kind: ItemKind;
  variant: RailIconVariant;
  color: string;
  name: string;
  subtitle: string;
  time: string;
}

export function ItemRow({ kind, variant, color, name, subtitle, time }: Props) {
  return (
    <View style={styles.row} accessible>
      <View style={styles.rail}>
        <RailIcon kind={kind} variant={variant} color={color} />
      </View>
      <View style={styles.texts}>
        <AppText style={styles.name} numberOfLines={1}>
          {name}
        </AppText>
        <AppText style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <View style={styles.timeColumn}>
        {/* 날짜가 붙으면 한글이 섞여 Wanted Sans(design-rules.md 글꼴) */}
        <AppText style={[styles.time, HANGUL_PATTERN.test(time) && styles.timeWithDate]}>{time}</AppText>
        <AppText style={styles.subtitle}>{variant === 'end' ? '종료' : '시작'}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center' },
  rail: {
    width: RAIL_WIDTH,
    height: ROW_HEIGHT,
    marginRight: RAIL_TEXT_GAP,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: NAME_SUBTITLE_GAP },
  timeColumn: { marginLeft: TEXT_TIME_GAP, alignItems: 'flex-end', gap: TIME_LABEL_GAP },
  name: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: NAME_FONT_SIZE,
    fontWeight: NAME_FONT_WEIGHT,
    color: COLORS.black,
  },
  subtitle: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: SUBTITLE_FONT_SIZE,
    fontWeight: SUBTITLE_FONT_WEIGHT,
    color: COLORS.gray2,
  },
  time: {
    includeFontPadding: false,
    fontFamily: FONTS.rubik,
    fontSize: TIME_FONT_SIZE,
    fontWeight: TIME_FONT_WEIGHT,
    color: COLORS.black,
  },
  timeWithDate: { fontFamily: FONTS.wantedSans, fontWeight: TIME_WITH_DATE_FONT_WEIGHT },
});
