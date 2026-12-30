import { Circle, G } from 'react-native-svg';

import type { ItemKind } from '../../../schedule/gameTimeline';
import { COLORS } from '../../../theme/colors';

import {
  BAND_HEIGHT,
  END_MARKER_BORDER,
  END_MARKER_OUTLINE,
  LANE_GAP,
  MULTIPLE_DOT_OFFSET_X,
  MULTIPLE_DOT_OFFSET_Y,
  MULTIPLE_DOT_RADIUS,
  MULTIPLE_DOT_WHITE_RADIUS,
  START_MARKER_BORDER,
} from './calendarMetrics';
import type { BandState, LaneCell } from './calendarTypes';
import { Marker } from './Marker';
import { placeDayMarkers, type PlacedMarker } from './markerRow';
import { MARKER_HEIGHT, MARKER_SHAPES } from './markerShapes';

const CENTER_Y = LANE_GAP + BAND_HEIGHT / 2;
const MARKER_Y = CENTER_Y - MARKER_HEIGHT / 2;

// 흰 도형이 묻히지 않도록 배경이 게임 색으로 차 있지 않은 칸에서는 게임 색 테두리를 두름
function needsBorder(bandState: BandState) {
  return bandState === 'none' || bandState === 'fade-end';
}

interface MarkerRowProps {
  markers: PlacedMarker[];
  color: string;
  outline?: number;
}

function MarkerRow({ markers, color, outline }: MarkerRowProps) {
  return markers.map(({ kind, x }) => (
    <Marker key={kind} kind={kind} color={color} x={x} y={MARKER_Y} outline={outline} />
  ));
}

interface MultipleDotProps {
  marker: PlacedMarker;
  color: string;
}

function MultipleDot({ marker, color }: MultipleDotProps) {
  const centerX = marker.x + MARKER_SHAPES[marker.kind].width + MULTIPLE_DOT_OFFSET_X;
  const centerY = MARKER_Y + MULTIPLE_DOT_OFFSET_Y;
  return (
    <>
      <Circle cx={centerX} cy={centerY} r={MULTIPLE_DOT_WHITE_RADIUS} fill={COLORS.surface} />
      <Circle cx={centerX} cy={centerY} r={MULTIPLE_DOT_RADIUS} fill={color} />
    </>
  );
}

interface EndMarkersProps {
  markers: PlacedMarker[];
  color: string;
  multipleEndKinds: ItemKind[];
}

// 겹친 마커의 테두리가 하나로 이어지도록, 마커별이 아니라 테두리 → 흰 바탕 → 도형 순서로 겹쳐 그림
function EndMarkers({ markers, color, multipleEndKinds }: EndMarkersProps) {
  return (
    <>
      <MarkerRow markers={markers} color={color} outline={END_MARKER_OUTLINE} />
      <MarkerRow markers={markers} color={COLORS.surface} outline={END_MARKER_OUTLINE - END_MARKER_BORDER} />
      <MarkerRow markers={markers} color={color} />
      {markers
        .filter(({ kind }) => multipleEndKinds.includes(kind))
        .map((marker) => (
          <MultipleDot key={marker.kind} marker={marker} color={color} />
        ))}
    </>
  );
}

interface StartMarkersProps {
  markers: PlacedMarker[];
  color: string;
  bandState: BandState;
}

function StartMarkers({ markers, color, bandState }: StartMarkersProps) {
  return (
    <>
      {needsBorder(bandState) && <MarkerRow markers={markers} color={color} outline={START_MARKER_BORDER} />}
      <MarkerRow markers={markers} color={COLORS.surface} />
    </>
  );
}

interface Props {
  lane: LaneCell;
  centerX: number;
  top: number;
}

export function DayMarkers({ lane, centerX, top }: Props) {
  if (lane.startKinds.length === 0 && lane.endKinds.length === 0) return null;

  const { startMarkers, endMarkers, width } = placeDayMarkers(lane);
  return (
    <G transform={`translate(${centerX - width / 2} ${top})`}>
      <EndMarkers markers={endMarkers} color={lane.color} multipleEndKinds={lane.multipleEndKinds} />
      <StartMarkers markers={startMarkers} color={lane.color} bandState={lane.bandState} />
    </G>
  );
}
