import { memo } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import type { CalendarDay } from '../../../schedule/calendarDay';
import { COLORS } from '../../../theme/colors';
import type { Lane } from '../calendar/lanes';
import { CALENDAR_GAP, CONTENT_GAP } from '../homeMetrics';

import { DayDetail } from './DayDetail';

interface Props {
  lanes: Lane[];
  day: CalendarDay;
  slideY: Animated.AnimatedInterpolation<number>;
  // 목록을 위로 올린 만큼 화면 맨 아래에 남는 빈칸. 스크롤 길이에서 뺌
  blankHeight: number;
}

// 달마다 다른 달력 높이에 맞춰 위아래로 움직이는 상세 목록. 넘기는 동안 다시 그리지 않도록 memo 사용
export const SlidingDetail = memo(function SlidingDetail({ lanes, day, slideY, blankHeight }: Props) {
  return (
    <View style={{ marginTop: -CALENDAR_GAP, marginBottom: -blankHeight }}>
      <Animated.View style={[styles.detail, { transform: [{ translateY: slideY }] }]}>
        <DayDetail lanes={lanes} day={day} />
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  // 배경색으로 달력의 마지막 주를 덮으며 올라감
  detail: { paddingTop: CONTENT_GAP, backgroundColor: COLORS.surface },
});
