import { StyleSheet } from 'react-native';

import { AppText } from '../../../components/AppText';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import type { Countdown } from './countdown';
import { COUNTDOWN_FONT_WEIGHT } from './stationCardMetrics';

interface Props {
  countdown: Countdown;
  fontSize: number;
}

export function CountdownText({ countdown, fontSize }: Props) {
  return <AppText style={[styles.countdown, styles[countdown.stage], { fontSize }]}>{countdown.text}</AppText>;
}

const styles = StyleSheet.create({
  countdown: {
    includeFontPadding: false,
    fontFamily: FONTS.rubik,
    fontWeight: COUNTDOWN_FONT_WEIGHT,
    fontVariant: ['tabular-nums'], // 숫자 폭을 같게 해서 매초 글자가 좌우로 흔들리지 않게 함
  },
  urgent: { color: COLORS.urgent },
  soon: { color: COLORS.black },
  later: { color: COLORS.gray2 },
  undecided: { color: COLORS.gray2, fontFamily: FONTS.wantedSans }, // "미정"은 한글(design-rules.md 글꼴)
});
