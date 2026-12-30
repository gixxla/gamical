// 달력의 크기와 간격은 모두 이 파일에서 조정. 단위는 px(글자 크기 포함). 글자 굵기도 여기서 조정

// design-rules.md에 있는 값
export const BAND_HEIGHT = 10;
export const BAND_END_INSET = 4; // 버전 사이 간격 8px의 절반

// 아래는 시안 캡처와 아이콘에서 잰 값. 시안을 보며 조정

// 달 제목. 여백은 임시 값
export const MONTH_LABEL_FONT_SIZE = 40;
export const MONTH_LABEL_FONT_WEIGHT = '700';
export const MONTH_LABEL_PADDING = 12;

// 요일 줄. 간격은 임시 값
export const WEEKDAY_FONT_SIZE = 8;
export const WEEKDAY_FONT_WEIGHT = '700';
export const WEEKDAY_GAP = 9; // 요일과 첫 주 숫자 사이

// 날짜 숫자
export const DAY_NUMBER_FONT_SIZE = 14;
export const DAY_NUMBER_FONT_WEIGHT = '500';
export const DAY_NUMBER_HEIGHT = 17;
export const DAY_NUMBER_GAP = 3; // 숫자 칸과 첫 레인 사이
export const TODAY_PILL_RADIUS = DAY_NUMBER_HEIGHT / 2;

// 줄 간격
export const LANE_HEIGHT = 16; // 레인 하나의 높이. 띠 사이 간격 = LANE_HEIGHT - BAND_HEIGHT
export const WEEK_GAP = 9; // 마지막 레인과 다음 주 숫자 사이

// 마커 사이. 모두 테두리를 뺀 도형 기준
export const END_MARKER_GAP = 4; // 끝 마커끼리
export const START_MARKER_GAP = 3; // 시작 마커끼리
export const END_TO_START_GAP = 6; // 끝 마커 묶음과 시작 마커 묶음 사이

// 띠가 없는 날의 시작 마커. 도형 바깥으로 게임 색 테두리(끝 마커와 같은 두께)
export const START_MARKER_BORDER = 1.5;

// 끝 마커. 도형 바깥으로 흰 바탕 2.5 + 게임 색 테두리 1.5
export const END_MARKER_OUTLINE = 4;
export const END_MARKER_BORDER = 1.5;

// 같은 종류가 여러 개 끝날 때의 점. 위치는 도형의 오른쪽 위 모서리 기준
export const MULTIPLE_DOT_OFFSET_X = 1.5;
export const MULTIPLE_DOT_OFFSET_Y = -1.5;
export const MULTIPLE_DOT_RADIUS = 1.5;
export const MULTIPLE_DOT_WHITE_RADIUS = 3;

// 점이 첫 레인 위로 나가도 잘리지 않게 두는 여유
export const MARKER_LAYER_OVERFLOW = 2;
