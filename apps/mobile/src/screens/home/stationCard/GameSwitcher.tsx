import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import type { CalendarDay } from '../../../schedule/calendarDay';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import { getCountdown } from './countdown';
import { CountdownText } from './CountdownText';
import type { GameCard } from './gameCards';
import type { PillPosition } from './GameNamePill';
import {
  SWITCHER_COUNTDOWN_FONT_SIZE,
  SWITCHER_GAP,
  SWITCHER_NICKNAME_FONT_SIZE,
  SWITCHER_NICKNAME_FONT_WEIGHT,
  SWITCHER_PADDING,
  SWITCHER_RADIUS,
  SWITCHER_ROW_GAP,
  SWITCHER_ROW_HEIGHT,
  SWITCHER_ROW_PADDING,
  SWITCHER_ROW_RADIUS,
  SWITCHER_SHADOW,
  SWITCHER_SUMMARY_FONT_SIZE,
  SWITCHER_SUMMARY_FONT_WEIGHT,
  SWITCHER_SWATCH_HEIGHT,
  SWITCHER_SWATCH_WIDTH,
  SWITCHER_WIDTH,
} from './stationCardMetrics';
import { formatGroupSummary } from './stationCardText';

interface RowProps {
  card: GameCard;
  isSelected: boolean;
  today: CalendarDay;
  now: number;
  onPress: () => void;
}

function GameRow({ card, isSelected, today, now, onPress }: RowProps) {
  const { nickname, color, items } = card;
  // 첫 일정이 가장 먼저 끝나므로 게임의 카운트다운도 첫 일정 기준
  const countdown = items.length > 0 ? getCountdown(items[0], today, now) : null;
  return (
    <Pressable style={[styles.row, isSelected && styles.selectedRow]} accessibilityRole="button" onPress={onPress}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <View style={styles.texts}>
        <AppText style={styles.nickname} numberOfLines={1}>
          {nickname}
        </AppText>
        <AppText style={styles.summary} numberOfLines={1}>
          {formatGroupSummary(items, now)}
        </AppText>
      </View>
      {countdown && <CountdownText countdown={countdown} fontSize={SWITCHER_COUNTDOWN_FONT_SIZE} />}
    </Pressable>
  );
}

interface Props {
  cards: GameCard[];
  selectedGameId: string;
  pillPosition: PillPosition;
  today: CalendarDay;
  now: number;
  onSelect: (gameId: string) => void;
  onClose: () => void;
}

export function GameSwitcher({ cards, selectedGameId, pillPosition, today, now, onSelect, onClose }: Props) {
  const position = { left: pillPosition.left, top: pillPosition.bottom + SWITCHER_GAP };
  return (
    // 알약 위치를 화면 맨 위부터 쟀으므로 상태 표시줄 아래까지 덮어야 위치가 맞음
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={onClose}>
      <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="닫기" onPress={onClose} />
      <View style={[styles.popup, position]}>
        {cards.map((card) => (
          <GameRow
            key={card.gameId}
            card={card}
            isSelected={card.gameId === selectedGameId}
            today={today}
            now={now}
            onPress={() => onSelect(card.gameId)}
          />
        ))}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  popup: {
    position: 'absolute',
    width: SWITCHER_WIDTH,
    padding: SWITCHER_PADDING,
    borderRadius: SWITCHER_RADIUS,
    backgroundColor: COLORS.surface,
    boxShadow: SWITCHER_SHADOW,
  },
  row: {
    height: SWITCHER_ROW_HEIGHT,
    paddingHorizontal: SWITCHER_ROW_PADDING,
    borderRadius: SWITCHER_ROW_RADIUS,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SWITCHER_ROW_GAP,
  },
  selectedRow: { backgroundColor: COLORS.gray5 },
  swatch: {
    width: SWITCHER_SWATCH_WIDTH,
    height: SWITCHER_SWATCH_HEIGHT,
    borderRadius: SWITCHER_SWATCH_HEIGHT / 2,
  },
  texts: { flex: 1 },
  nickname: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: SWITCHER_NICKNAME_FONT_SIZE,
    fontWeight: SWITCHER_NICKNAME_FONT_WEIGHT,
    color: COLORS.black,
  },
  summary: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: SWITCHER_SUMMARY_FONT_SIZE,
    fontWeight: SWITCHER_SUMMARY_FONT_WEIGHT,
    color: COLORS.gray2,
  },
});
