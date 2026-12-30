import { StyleSheet } from 'react-native';

import { AppText } from '../../../components/AppText';
import { FONTS } from '../../../theme/fonts';

import { MONTH_TITLE_FONT_SIZE, MONTH_TITLE_FONT_WEIGHT, MONTH_TITLE_PADDING } from './headerMetrics';

interface Props {
  month: number;
}

export function MonthTitle({ month }: Props) {
  return <AppText style={styles.title}>{month}</AppText>;
}

const styles = StyleSheet.create({
  title: {
    fontFamily: FONTS.rubik,
    fontSize: MONTH_TITLE_FONT_SIZE,
    fontWeight: MONTH_TITLE_FONT_WEIGHT,
    padding: MONTH_TITLE_PADDING,
  },
});
