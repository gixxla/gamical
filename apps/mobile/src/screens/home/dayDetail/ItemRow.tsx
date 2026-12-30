import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import {
  HANGUL_TIME_FONT_WEIGHT,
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
} from './dayDetailMetrics';

const HANGUL_PATTERN = /[가-힣]/;

interface Props {
  name: string;
  subtitle: string;
  time: string;
  label: string;
}

export function ItemRow({ name, subtitle, time, label }: Props) {
  return (
    <View style={styles.row} accessible>
      <View style={styles.texts}>
        <AppText style={styles.name} numberOfLines={1}>
          {name}
        </AppText>
        <AppText style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      <View style={styles.timeColumn}>
        {/* 시각 대신 "업데이트 전"이 오면 한글이라 Wanted Sans(design-rules.md 글꼴) */}
        <AppText style={[styles.time, HANGUL_PATTERN.test(time) && styles.hangulTime]}>{time}</AppText>
        <AppText style={styles.subtitle}>{label}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { height: ROW_HEIGHT, paddingLeft: RAIL_WIDTH + RAIL_TEXT_GAP, flexDirection: 'row', alignItems: 'center' },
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
  hangulTime: { fontFamily: FONTS.wantedSans, fontWeight: HANGUL_TIME_FONT_WEIGHT },
});
