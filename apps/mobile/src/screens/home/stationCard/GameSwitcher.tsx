import { useCallback, useEffect } from 'react';
import { Animated, BackHandler, Pressable, StyleSheet, useAnimatedValue, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import type { CalendarDay } from '../../../schedule/calendarDay';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import { getCountdown } from './countdown';
import { CountdownText } from './CountdownText';
import type { GameCard } from './gameCards';
import {
  CAPSULE_BORDER,
  CAPSULE_HEIGHT,
  CAPSULE_MARGIN,
  CAPSULE_PADDING,
  PILL_HEIGHT,
  SUBTITLE_FONT_WEIGHT,
  SWITCHER_COUNTDOWN_FONT_SIZE,
  SWITCHER_FADE_MS,
  SWITCHER_GAP,
  SWITCHER_NICKNAME_FONT_SIZE,
  SWITCHER_PADDING,
  SWITCHER_RADIUS,
  SWITCHER_ROW_GAP,
  SWITCHER_ROW_HEIGHT,
  SWITCHER_ROW_PADDING,
  SWITCHER_ROW_RADIUS,
  SWITCHER_SHADOW,
  SWITCHER_SUMMARY_FONT_SIZE,
  SWITCHER_SWATCH_HEIGHT,
  SWITCHER_SWATCH_WIDTH,
  SWITCHER_TEXT_GAP,
  SWITCHER_WIDTH,
  TITLE_FONT_WEIGHT,
} from './stationCardMetrics';
import { formatGroupSummary } from './stationCardText';

// 카드의 위쪽 끝부터 알약의 아래쪽 끝까지
const PILL_BOTTOM = (CAPSULE_HEIGHT + PILL_HEIGHT) / 2;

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
  // 홈 화면 안에서 카드가 시작하는 높이
  cardTop: number;
  today: CalendarDay;
  now: number;
  onSelect: (gameId: string) => void;
  onClose: () => void;
}

export function GameSwitcher({ cards, selectedGameId, cardTop, today, now, onSelect, onClose }: Props) {
  const opacity = useAnimatedValue(0);

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: SWITCHER_FADE_MS, useNativeDriver: true }).start();
  }, [opacity]);

  // 다 사라진 뒤에 화면에서 제거
  const fadeOut = useCallback(() => {
    Animated.timing(opacity, { toValue: 0, duration: SWITCHER_FADE_MS, useNativeDriver: true }).start(onClose);
  }, [opacity, onClose]);

  // 안드로이드의 뒤로 버튼으로도 닫기
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      fadeOut();
      return true;
    });
    return () => subscription.remove();
  }, [fadeOut]);

  function handleSelect(gameId: string) {
    onSelect(gameId);
    fadeOut();
  }

  return (
    // Modal은 안드로이드에서 상태 표시줄 높이만큼 위치가 어긋날 수 있어, 카드와 같은 화면 안에 겹쳐 그림
    <View style={styles.overlay} accessibilityViewIsModal>
      <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="닫기" onPress={fadeOut} />
      <Animated.View
        needsOffscreenAlphaCompositing // 안드로이드에서 겹친 부분이 비치지 않게 팝업 전체를 한 장으로 흐리게 함
        style={[styles.popup, { top: cardTop + PILL_BOTTOM + SWITCHER_GAP, opacity }]}
      >
        {cards.map((card) => (
          <GameRow
            key={card.gameId}
            card={card}
            isSelected={card.gameId === selectedGameId}
            today={today}
            now={now}
            onPress={() => handleSelect(card.gameId)}
          />
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 1 }, // 뒤에 오는 달력보다 위에 표시
  popup: {
    position: 'absolute',
    left: CAPSULE_MARGIN + CAPSULE_BORDER + CAPSULE_PADDING, // 알약의 왼쪽 끝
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
  texts: { flex: 1, gap: SWITCHER_TEXT_GAP },
  nickname: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: SWITCHER_NICKNAME_FONT_SIZE,
    fontWeight: TITLE_FONT_WEIGHT,
    color: COLORS.black,
  },
  summary: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: SWITCHER_SUMMARY_FONT_SIZE,
    fontWeight: SUBTITLE_FONT_WEIGHT,
    color: COLORS.gray2,
  },
});
