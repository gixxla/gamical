// 역 표지 카드와 게임 전환 팝업의 크기와 간격은 모두 이 파일에서 조정. 단위는 px(글자 크기 포함). 글자 굵기도 여기서 조정

// design-rules.md에 있는 값
export const INACTIVE_DOT_OPACITY = 0.4;

// 아래는 시안 캡처에서 잰 값. 시안을 보며 조정

// 카드 뒤의 게임 색 띠와 양옆 화살표
export const CARD_BAND_HEIGHT = 16;
export const ARROW_WIDTH = 5;
export const ARROW_HEIGHT = 8;
export const ARROW_TOUCH_PADDING = 12; // 화살표를 누르기 쉽게 카드 안쪽으로 넓히는 폭

// 흰 캡슐
export const CAPSULE_HEIGHT = 46;
export const CAPSULE_BORDER = 3;
export const CAPSULE_MARGIN = 21; // 화면 가장자리와 캡슐 사이. 화살표가 놓이는 자리
export const CAPSULE_PADDING = 11; // 테두리 안쪽부터 내용까지
export const CAPSULE_CONTENT_GAP = 6; // 게임 이름, 제목, 카운트다운 사이

// 게임 이름 알약
export const PILL_PADDING = 8; // 게임 이름과 알약 양 끝 사이. 알약 너비는 별명 길이에 따라 달라짐
export const PILL_HEIGHT = 19;
export const PILL_FONT_SIZE = 10;
export const PILL_FONT_WEIGHT = '600';
export const PILL_CARET_GAP = 5; // 게임 이름과 아래 삼각형 사이
export const PILL_CARET_WIDTH = 8;
export const PILL_CARET_HEIGHT = 6;

// 제목, 부제, 카운트다운
export const TITLE_FONT_SIZE = 12;
export const TITLE_FONT_WEIGHT = '600';
export const SUBTITLE_FONT_SIZE = 10;
export const SUBTITLE_FONT_WEIGHT = '400';
export const TITLE_SUBTITLE_GAP = 2;
export const COUNTDOWN_FONT_SIZE = 12;
export const COUNTDOWN_FONT_WEIGHT = '500'; // 팝업의 카운트다운도 같은 굵기

// page-indicator
export const DOT_SIZE = 4;
export const DOT_GAP = 2;
export const DOTS_MARGIN_TOP = 6; // 캡슐과 점 사이
export const CARD_MARGIN_BOTTOM = 16; // 점과 달력 사이(임시 값)

// 게임 전환 팝업
export const SWITCHER_WIDTH = 176;
export const SWITCHER_GAP = 6; // 게임 이름 알약과 팝업 사이(임시 값)
export const SWITCHER_PADDING = 8;
export const SWITCHER_RADIUS = 16;
export const SWITCHER_SHADOW = '0 2px 16px rgba(0, 0, 0, 0.2)'; // 임시 값
export const SWITCHER_ROW_HEIGHT = 36;
export const SWITCHER_ROW_PADDING = 12;
export const SWITCHER_ROW_RADIUS = 8;
export const SWITCHER_ROW_GAP = 8; // 띠 색 견본, 별명, 카운트다운 사이
export const SWITCHER_SWATCH_WIDTH = 16;
export const SWITCHER_SWATCH_HEIGHT = 6;
export const SWITCHER_NICKNAME_FONT_SIZE = 10;
export const SWITCHER_NICKNAME_FONT_WEIGHT = '600';
export const SWITCHER_SUMMARY_FONT_SIZE = 8;
export const SWITCHER_SUMMARY_FONT_WEIGHT = '400';
export const SWITCHER_COUNTDOWN_FONT_SIZE = 10;
