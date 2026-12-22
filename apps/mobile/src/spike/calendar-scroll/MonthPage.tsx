import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import type { DayCell, LaneCell, MonthPageData } from './fakeMonths';
import { MarkerShape } from './MarkerShape';

// 띠 두께만 design-rules.md 레인의 값. 나머지 크기와 색은 성능 확인용 임시 값
const BAND_HEIGHT = 10;
const LANE_HEIGHT = 16;
const CAPSULE_HEIGHT = 14;
const MARKER_SIZE = 8;
const DAY_NUMBER_HEIGHT = 24;
const TEMP_TEXT = { weekday: '#1A1A1A', offday: '#8C8C8C', outside: '#D0D0D0' };

function Band({ lane }: { lane: LaneCell }) {
  if (lane.band === 'none') return null;
  if (lane.band === 'fade-end') {
    return (
      <View style={[styles.band, { backgroundImage: `linear-gradient(to right, ${lane.color}, ${lane.color}00)` }]} />
    );
  }
  return (
    <View
      style={[
        styles.band,
        { backgroundColor: lane.color },
        (lane.band === 'start' || lane.band === 'single') && styles.bandStart,
        (lane.band === 'end' || lane.band === 'single') && styles.bandEnd,
      ]}
    />
  );
}

function Lane({ lane }: { lane: LaneCell }) {
  return (
    <View style={styles.lane}>
      <Band lane={lane} />
      <View style={styles.markers}>
        {lane.starts.map((kind) => (
          <MarkerShape key={kind} kind={kind} color={colors.surface} size={MARKER_SIZE} />
        ))}
        {lane.ends.length > 0 && (
          <View style={[styles.capsule, { borderColor: lane.color }]}>
            {lane.ends.map((kind) => (
              <MarkerShape key={kind} kind={kind} color={lane.color} size={MARKER_SIZE} />
            ))}
            {lane.hasMultipleEnds && <View style={[styles.dot, { backgroundColor: lane.color }]} />}
          </View>
        )}
      </View>
    </View>
  );
}

function Day({ day }: { day: DayCell }) {
  const color = day.isOutside ? TEMP_TEXT.outside : day.isOffday ? TEMP_TEXT.offday : TEMP_TEXT.weekday;
  return (
    <View style={styles.day}>
      <Text style={[styles.dayNumber, { color }]}>{day.day}</Text>
      {day.lanes.map((lane) => (
        <Lane key={lane.color} lane={lane} />
      ))}
    </View>
  );
}

type Props = { month: MonthPageData; width: number };

export const MonthPage = memo(function MonthPage({ month, width }: Props) {
  return (
    <View style={{ width }}>
      <Text style={styles.monthLabel}>{month.label}</Text>
      {month.weeks.map((week) => (
        <View key={week[0].key} style={styles.week}>
          {week.map((day) => (
            <Day key={day.key} day={day} />
          ))}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  monthLabel: { fontSize: 24, fontWeight: '700', padding: 12 },
  week: { flexDirection: 'row' },
  day: { flex: 1, paddingBottom: 4 },
  dayNumber: { height: DAY_NUMBER_HEIGHT, lineHeight: DAY_NUMBER_HEIGHT, textAlign: 'center', fontSize: 12 },
  lane: { height: LANE_HEIGHT, justifyContent: 'center' },
  band: { position: 'absolute', left: 0, right: 0, height: BAND_HEIGHT },
  bandStart: {
    left: 2,
    borderTopLeftRadius: BAND_HEIGHT / 2,
    borderBottomLeftRadius: BAND_HEIGHT / 2,
  },
  bandEnd: {
    right: 2,
    borderTopRightRadius: BAND_HEIGHT / 2,
    borderBottomRightRadius: BAND_HEIGHT / 2,
  },
  markers: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 2 },
  capsule: {
    height: CAPSULE_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderRadius: CAPSULE_HEIGHT / 2,
    backgroundColor: colors.surface,
  },
  dot: { position: 'absolute', top: 1, right: 2, width: 3, height: 3, borderRadius: 1.5 },
});
