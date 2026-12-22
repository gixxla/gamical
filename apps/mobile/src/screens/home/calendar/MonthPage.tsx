import { Fragment, memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '../../../theme/colors';
import type { DayCell, MonthPageData } from './calendarTypes';
import { BAND_HEIGHT, CAPSULE_BORDER, LANE_HEIGHT, layoutWeek, type BandSegment } from './weekLayout';

// 달력 본 구현에서 정할 임시 값
const DAY_NUMBER_HEIGHT = 24;
const TEMP_TEXT = { weekday: '#1A1A1A', offday: '#8C8C8C', outside: '#D0D0D0' };

function Band({ band }: { band: BandSegment }) {
  const { color, left, top, width } = band;
  return (
    <View
      style={[
        styles.band,
        { left, top, width },
        band.isFade
          ? { backgroundImage: `linear-gradient(to right, ${color}, ${color}00)` }
          : { backgroundColor: color },
        band.isStart && styles.bandStart,
        band.isEnd && styles.bandEnd,
      ]}
    />
  );
}

function dayColor(day: DayCell) {
  if (day.isOutside) return TEMP_TEXT.outside;
  return day.isOffday ? TEMP_TEXT.offday : TEMP_TEXT.weekday;
}

function Week({ week, width }: { week: DayCell[]; width: number }) {
  const { bands, startShapes, lanes } = layoutWeek(week, width / week.length);
  const lanesHeight = week[0].lanes.length * LANE_HEIGHT;
  return (
    <View style={styles.week}>
      <View style={styles.dayNumbers}>
        {week.map((day) => (
          <Text key={day.key} style={[styles.dayNumber, { color: dayColor(day) }]}>
            {day.day}
          </Text>
        ))}
      </View>
      <View style={{ height: lanesHeight }}>
        {bands.map((band) => (
          <Band key={band.key} band={band} />
        ))}
        {/* 안드로이드의 react-native-svg는 Svg마다 비트맵을 만들므로 한 주에 하나만 사용(tech-decisions.md ADR-023) */}
        <Svg style={styles.markers} width={width} height={lanesHeight}>
          {startShapes !== '' && <Path d={startShapes} fill={colors.surface} />}
          {lanes.map((lane) => (
            <Fragment key={lane.color}>
              <Path d={lane.capsules} fill={colors.surface} stroke={lane.color} strokeWidth={CAPSULE_BORDER} />
              <Path d={lane.shapes} fill={lane.color} />
            </Fragment>
          ))}
        </Svg>
      </View>
    </View>
  );
}

type Props = { month: MonthPageData; width: number };

export const MonthPage = memo(function MonthPage({ month, width }: Props) {
  return (
    <View style={{ width }}>
      <Text style={styles.monthLabel}>{month.label}</Text>
      {month.weeks.map((week) => (
        <Week key={week[0].key} week={week} width={width} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  monthLabel: { fontSize: 24, fontWeight: '700', padding: 12 },
  week: { paddingBottom: 4 },
  dayNumbers: { flexDirection: 'row' },
  dayNumber: {
    flex: 1,
    height: DAY_NUMBER_HEIGHT,
    lineHeight: DAY_NUMBER_HEIGHT,
    textAlign: 'center',
    fontSize: 12,
  },
  markers: { position: 'absolute' },
  band: { position: 'absolute', height: BAND_HEIGHT },
  bandStart: { borderTopLeftRadius: BAND_HEIGHT / 2, borderBottomLeftRadius: BAND_HEIGHT / 2 },
  bandEnd: { borderTopRightRadius: BAND_HEIGHT / 2, borderBottomRightRadius: BAND_HEIGHT / 2 },
});
