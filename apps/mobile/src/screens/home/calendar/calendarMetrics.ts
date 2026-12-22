// 달력의 크기와 간격은 모두 이 파일에서 조정. 단위는 px(글자 크기 포함)

// design-rules.md에 있는 값
export const BAND_HEIGHT = 10;
export const BAND_END_INSET = 2; // 버전 사이 간격 4px의 절반

// 아래는 모두 임시 값

// 달 제목
export const MONTH_LABEL_FONT_SIZE = 24;
export const MONTH_LABEL_PADDING = 12;

// 날짜 숫자
export const DAY_NUMBER_FONT_SIZE = 12;
export const DAY_NUMBER_HEIGHT = 24;

// 줄 간격
export const LANE_HEIGHT = 16; // 레인 하나의 높이. 띠 사이 간격 = LANE_HEIGHT - BAND_HEIGHT
export const WEEK_GAP = 4; // 마지막 레인과 다음 주 숫자 사이

// 마커
export const MARKER_SIZE = 8;
export const MARKER_GAP = 2;

// 끝 캡슐
export const CAPSULE_HEIGHT = 14; // LANE_HEIGHT보다 크면 잘림
export const CAPSULE_PADDING = 5.5; // 캡슐 바깥선에서 첫 마커까지(테두리 포함)
export const CAPSULE_BORDER = 1.5;

// 같은 종류가 여러 개 끝날 때의 점
export const MULTIPLE_DOT_SIZE = 3;
