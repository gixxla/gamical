import { StyleSheet, Text } from 'react-native';

import { COLORS } from '../../../theme/colors';

import type { Countdown } from './countdown';

const STAGE_COLOR = { urgent: COLORS.urgent, soon: COLORS.black, later: COLORS.gray2 };

interface Props {
  countdown: Countdown;
  fontSize: number;
}

export function CountdownText({ countdown, fontSize }: Props) {
  return <Text style={[styles.countdown, { fontSize, color: STAGE_COLOR[countdown.stage] }]}>{countdown.text}</Text>;
}

const styles = StyleSheet.create({
  // 숫자 폭을 같게 해서 매초 글자가 좌우로 흔들리지 않게 함
  countdown: { fontWeight: '600', fontVariant: ['tabular-nums'] },
});
