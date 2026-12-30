import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { FONTS } from '../../../theme/fonts';

import {
  HEADER_PADDING_HORIZONTAL,
  MONTH_TITLE_FONT_SIZE,
  MONTH_TITLE_FONT_WEIGHT,
  MONTH_TITLE_HEIGHT,
} from './headerMetrics';

interface Props {
  month: number;
}

export function MonthTitle({ month }: Props) {
  return (
    <View style={styles.container}>
      <AppText style={styles.title}>{month}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: MONTH_TITLE_HEIGHT, justifyContent: 'center', paddingHorizontal: HEADER_PADDING_HORIZONTAL },
  title: {
    includeFontPadding: false,
    fontFamily: FONTS.rubik,
    fontSize: MONTH_TITLE_FONT_SIZE,
    fontWeight: MONTH_TITLE_FONT_WEIGHT,
  },
});
