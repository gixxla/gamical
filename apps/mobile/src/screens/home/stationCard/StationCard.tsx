import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { CalendarDay } from '../../../schedule/calendarDay';
import { useNow } from '../../../schedule/useNow';
import { COLORS } from '../../../theme/colors';
import type { Lane } from '../calendar/lanes';

import { createGameCards } from './gameCards';
import { GameNamePill, type PillPosition } from './GameNamePill';
import { GameSwitcher } from './GameSwitcher';
import { ItemPager } from './ItemPager';
import { StationCapsule } from './StationCapsule';
import { CAPSULE_HEIGHT, CARD_BAND_HEIGHT, CARD_MARGIN_BOTTOM, DOT_SIZE, DOTS_MARGIN_TOP } from './stationCardMetrics';

// 게임 색이 없는 빈 화면의 띠와 캡슐 색
const NO_GAME_COLOR = COLORS.gray3;

interface Props {
  lanes: Lane[];
  today: CalendarDay;
}

export function StationCard({ lanes, today }: Props) {
  const now = useNow();
  const cards = createGameCards(lanes, now);
  // 처음에는 마감이 가장 가까운 게임. 그 뒤에는 다른 게임의 마감이 더 가까워져도 보던 게임 유지
  const [selectedGameId, setSelectedGameId] = useState(cards[0]?.gameId);
  // null이면 게임 전환 팝업이 닫힌 상태
  const [pillPosition, setPillPosition] = useState<PillPosition | null>(null);

  const card = cards.find(({ gameId }) => gameId === selectedGameId) ?? cards[0];

  function handleSelect(gameId: string) {
    setSelectedGameId(gameId);
    setPillPosition(null);
  }

  if (card === undefined) {
    return (
      <View style={styles.container}>
        <View style={[styles.band, { backgroundColor: NO_GAME_COLOR }]} />
        <StationCapsule
          color={NO_GAME_COLOR}
          pill={<GameNamePill name="없음" color={NO_GAME_COLOR} />}
          title="어떤 게임을 플레이하시나요?"
          subtitle="설정에서 게임을 추가해주세요."
        />
      </View>
    );
  }

  const { gameId, nickname, color, items } = card;
  return (
    <View style={styles.container}>
      <View style={[styles.band, { backgroundColor: color }]} />
      {items.length === 0 ? (
        <StationCapsule
          color={color}
          pill={<GameNamePill name={nickname} color={color} onPress={setPillPosition} />}
          title="예정된 일정이 없어요"
          subtitle="새 일정이 공지되면 여기에 표시돼요."
        />
      ) : (
        // 게임을 바꾸거나 일정이 끝나 목록이 달라지면 첫 일정부터 다시 표시
        <ItemPager
          key={items.map(({ schedule }) => schedule.id).join()}
          card={card}
          today={today}
          now={now}
          onPressPill={setPillPosition}
        />
      )}
      {pillPosition && (
        <GameSwitcher
          cards={cards}
          selectedGameId={gameId}
          pillPosition={pillPosition}
          today={today}
          now={now}
          onSelect={handleSelect}
          onClose={() => setPillPosition(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // 화살표와 점이 없는 카드도 같은 높이
  container: { height: CAPSULE_HEIGHT + DOTS_MARGIN_TOP + DOT_SIZE, marginBottom: CARD_MARGIN_BOTTOM },
  band: {
    position: 'absolute',
    top: (CAPSULE_HEIGHT - CARD_BAND_HEIGHT) / 2,
    left: 0,
    right: 0,
    height: CARD_BAND_HEIGHT,
  },
});
