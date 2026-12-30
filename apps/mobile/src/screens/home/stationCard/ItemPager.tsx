import { useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import type { CalendarDay } from '../../../schedule/calendarDay';

import { getCountdown } from './countdown';
import type { GameCard } from './gameCards';
import { GameNamePill, type PillPosition } from './GameNamePill';
import { PageArrow } from './PageArrow';
import { PageIndicator } from './PageIndicator';
import { StationCapsule } from './StationCapsule';
import { DOT_SIZE, DOTS_MARGIN_TOP } from './stationCardMetrics';
import { formatSubtitle } from './stationCardText';

interface Props {
  card: GameCard;
  today: CalendarDay;
  now: number;
  onPressPill: (position: PillPosition) => void;
}

// 한 게임의 일정을 좌우로 넘겨 보는 부분. 띠는 그대로 있고 캡슐만 움직임
export function ItemPager({ card, today, now, onPressPill }: Props) {
  const { items, nickname, color } = card;
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const lastIndex = items.length - 1;

  function handleScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    // 끝에서 더 당기면 범위를 벗어나므로 첫 장과 마지막 장 사이로 제한
    const index = Math.round(nativeEvent.contentOffset.x / width);
    setPageIndex(Math.min(Math.max(index, 0), lastIndex));
  }

  function scrollToPage(index: number) {
    scrollRef.current?.scrollTo({ x: index * width });
  }

  return (
    <View>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={lastIndex > 0}
        scrollEventThrottle={16}
        onScroll={handleScroll}
      >
        {items.map((item) => (
          <View key={item.schedule.id} style={{ width }}>
            <StationCapsule
              color={color}
              pill={<GameNamePill name={nickname} color={color} onPress={onPressPill} />}
              title={item.schedule.name}
              subtitle={formatSubtitle(item, now)}
              countdown={getCountdown(item, today, now)}
            />
          </View>
        ))}
      </ScrollView>
      {pageIndex > 0 && <PageArrow side="left" onPress={() => scrollToPage(pageIndex - 1)} />}
      {pageIndex < lastIndex && <PageArrow side="right" onPress={() => scrollToPage(pageIndex + 1)} />}
      <View style={styles.dots}>
        {lastIndex > 0 && <PageIndicator pageCount={items.length} pageIndex={pageIndex} color={color} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // 점이 없을 때도 높이를 유지해서 게임을 바꿔도 달력이 움직이지 않게 함
  dots: { height: DOT_SIZE, marginTop: DOTS_MARGIN_TOP },
});
