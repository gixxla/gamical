import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../../../components/AppText';
import { Caret } from '../../../components/Caret';
import { COLORS } from '../../../theme/colors';
import { FONTS } from '../../../theme/fonts';

import {
  BADGE_FONT_SIZE,
  BADGE_FONT_WEIGHT,
  BADGE_NUMBER_HEIGHT,
  BADGE_PADDING_HORIZONTAL,
  BADGE_PADDING_VERTICAL,
  GAME_GAP,
  RAIL_LINE_WIDTH,
  RAIL_WIDTH,
  ROW_HEIGHT,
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
import { formatEndTime, formatItemSubtitle, formatStartTime } from './dayDetailText';
import type { DayItemGroup } from './dayItems';
import { ItemRow } from './ItemRow';
import type { RailIconVariant } from './RailIcon';

interface GameItemsProps {
  group: DayItemGroup;
  variant: RailIconVariant;
}

function GameItems({ group: { color, items }, variant }: GameItemsProps) {
  const formatItemTime = variant === 'end' ? formatEndTime : formatStartTime;
  return (
    <View>
      <View style={[styles.rail, { backgroundColor: color }]} />
      {items.map((item) => (
        <ItemRow
          key={item.schedule.id}
          kind={item.kind}
          variant={variant}
          color={color}
          name={item.schedule.name}
          subtitle={formatItemSubtitle(item)}
          time={formatItemTime(item)}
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
          <AppText style={styles.count}>{itemCount}</AppText>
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
    color: COLORS.white,
  },
  games: { gap: GAME_GAP },
  // 첫 아이콘의 가운데부터 마지막 아이콘의 가운데까지. 일정이 하나면 높이가 0(design-rules.md 날짜 상세 목록)
  rail: {
    position: 'absolute',
    top: ROW_HEIGHT / 2,
    bottom: ROW_HEIGHT / 2,
    left: (RAIL_WIDTH - RAIL_LINE_WIDTH) / 2,
    width: RAIL_LINE_WIDTH,
  },
});
