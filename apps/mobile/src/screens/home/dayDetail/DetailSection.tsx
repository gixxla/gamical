import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { Caret } from '../../../components/Caret';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import {
  BADGE_FONT_SIZE,
  BADGE_FONT_WEIGHT,
  BADGE_LINE_HEIGHT,
  BADGE_NUMBER_HEIGHT,
  BADGE_NUMBER_SHIFT,
  BADGE_ONE_SHIFT,
  BADGE_PADDING_HORIZONTAL,
  BADGE_PADDING_VERTICAL,
  GAME_GAP,
  SECTION_CARET_HEIGHT,
  SECTION_CARET_WIDTH,
  SECTION_FONT_SIZE,
  SECTION_FONT_WEIGHT,
  SECTION_HEADER_GAP,
  SECTION_HEADER_HEIGHT,
  SECTION_HEADER_PADDING,
  SECTION_LINE_HEIGHT,
  SECTION_ROWS_GAP,
} from './dayDetailMetrics';
import { createEndTimeText, createStartTimeText, formatItemSubtitle } from './dayDetailText';
import type { DayItemGroup } from './dayItems';
import { GameRail, type RailVariant } from './GameRail';
import { ItemRow } from './ItemRow';

interface GameItemsProps {
  group: DayItemGroup;
  variant: RailVariant;
}

function GameItems({ group: { color, items }, variant }: GameItemsProps) {
  const createItemTimeText = variant === 'end' ? createEndTimeText : createStartTimeText;
  return (
    <View>
      <GameRail kinds={items.map(({ kind }) => kind)} variant={variant} color={color} />
      {items.map((item) => (
        <ItemRow
          key={item.schedule.id}
          name={item.schedule.name}
          subtitle={formatItemSubtitle(item)}
          {...createItemTimeText(item)}
        />
      ))}
    </View>
  );
}

interface Props extends Pick<GameItemsProps, 'variant'> {
  title: string;
  groups: DayItemGroup[];
}

export function DetailSection({ title, groups, variant }: Props) {
  const [isOpen, setIsOpen] = useState(true);
  const itemCount = groups.reduce((count, { items }) => count + items.length, 0);

  // 숨겨도 접은 상태를 기억하도록 컴포넌트는 남겨 둠
  if (itemCount === 0) return null;

  return (
    <View style={styles.section}>
      <Pressable
        style={styles.header}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        hitSlop={SECTION_ROWS_GAP}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Caret
          direction={isOpen ? 'down' : 'up'}
          width={SECTION_CARET_WIDTH}
          height={SECTION_CARET_HEIGHT}
          color={COLORS.gray}
        />
        <AppText style={styles.title}>{title}</AppText>
        <View style={styles.line} />
        <View style={styles.badge}>
          <AppText style={[styles.count, itemCount === 1 ? styles.one : styles.others]}>{itemCount}</AppText>
        </View>
      </Pressable>
      {isOpen && (
        <View style={styles.games}>
          {groups.map((group) => (
            <GameItems key={group.gameId} group={group} variant={variant} />
          ))}
        </View>
      )}
    </View>
  );
}

const BADGE_HEIGHT = BADGE_NUMBER_HEIGHT + BADGE_PADDING_VERTICAL * 2;

const styles = StyleSheet.create({
  section: { gap: SECTION_ROWS_GAP },
  header: {
    height: SECTION_HEADER_HEIGHT,
    paddingLeft: SECTION_HEADER_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SECTION_HEADER_GAP,
  },
  title: {
    includeFontPadding: false,
    fontFamily: FONTS.wantedSans,
    fontSize: SECTION_FONT_SIZE,
    fontWeight: SECTION_FONT_WEIGHT,
    color: COLORS.gray,
  },
  line: { flex: 1, height: SECTION_LINE_HEIGHT, backgroundColor: COLORS.gray },
  badge: {
    minWidth: BADGE_HEIGHT, // 숫자 1처럼 좁아도 세로로 긴 모양이 되지 않게 함
    height: BADGE_HEIGHT,
    paddingHorizontal: BADGE_PADDING_HORIZONTAL,
    borderRadius: BADGE_HEIGHT / 2,
    backgroundColor: COLORS.gray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    includeFontPadding: false,
    fontFamily: FONTS.rubik,
    fontSize: BADGE_FONT_SIZE,
    fontWeight: BADGE_FONT_WEIGHT,
    lineHeight: BADGE_LINE_HEIGHT,
    color: COLORS.white,
  },
  one: { transform: [{ translateX: BADGE_ONE_SHIFT }] },
  others: { transform: [{ translateX: BADGE_NUMBER_SHIFT }] },
  games: { gap: GAME_GAP },
});
