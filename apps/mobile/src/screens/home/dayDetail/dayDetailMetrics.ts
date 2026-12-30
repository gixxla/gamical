import { Platform } from 'react-native';

// 날짜 상세 목록의 크기와 간격은 모두 이 파일에서 조정. 단위는 px(글자 크기 포함). 글자 굵기도 여기서 조정
// 시안 캡처에서 잰 값. "임시 값"은 시안에 없어 임의로 정한 값

export const DETAIL_PADDING = 12; // 화면 양옆과 목록 사이

// 선택한 날짜
export const DATE_FONT_SIZE = 20;
export const DATE_FONT_WEIGHT = '700';
export const DATE_SECTION_GAP = 16; // 날짜와 첫 섹션 사이

// 섹션 제목(오늘 종료, 오늘 시작)
export const SECTION_GAP = 16; // 섹션과 섹션 사이
export const SECTION_HEADER_HEIGHT = 15; // 개수 배지와 같은 높이
export const SECTION_HEADER_PADDING = 4; // 목록 왼쪽 끝과 삼각형 사이
export const SECTION_HEADER_GAP = 6; // 삼각형, 제목, 선, 개수 배지 사이
export const SECTION_CARET_WIDTH = 10;
export const SECTION_CARET_HEIGHT = 8;
export const SECTION_FONT_SIZE = 12;
export const SECTION_FONT_WEIGHT = '700';
export const SECTION_LINE_HEIGHT = 1;
export const SECTION_ROWS_GAP = 8; // 섹션 제목과 첫 일정 사이

// 개수 배지
export const BADGE_PADDING_HORIZONTAL = 6;
export const BADGE_PADDING_VERTICAL = 4;
export const BADGE_NUMBER_HEIGHT = 7; // 글꼴의 위아래 빈 공간을 뺀 숫자의 키
export const BADGE_LINE_HEIGHT = 13; // 글꼴의 빈 공간까지 포함한 높이. 배지 높이와의 차이가 짝수여야 숫자가 정가운데에 옴
// 배지 숫자를 좌우로 옮기는 값(양수면 오른쪽). 안드로이드는 숫자가 왼쪽으로 0.3 치우쳐 그려짐(갤럭시 A31 사진에서 잰 값)
export const BADGE_NUMBER_SHIFT = Platform.OS === 'android' ? 0.3 : 0;
// 숫자 1만은 치우친 갤럭시의 모양이 기준이라, 아이폰을 갤럭시에 맞춤
export const BADGE_ONE_SHIFT = Platform.OS === 'ios' ? -0.3 : 0;
export const BADGE_FONT_SIZE = 10;
export const BADGE_FONT_WEIGHT = '500';

// 일정 한 줄
export const ROW_HEIGHT = 40;
export const GAME_GAP = 4; // 게임과 게임 사이
export const RAIL_WIDTH = 24; // 아이콘과 연결선이 놓이는 칸. 아이콘은 가운데
export const RAIL_LINE_WIDTH = 6;
export const RAIL_TEXT_GAP = 8; // 아이콘 칸과 일정 이름 사이
export const TEXT_TIME_GAP = 16; // 일정 이름·부제와 시각 사이
export const NAME_SUBTITLE_GAP = 2;
export const TIME_LABEL_GAP = 1; // 시각과 종료·시작 사이
export const NAME_FONT_SIZE = 12;
export const NAME_FONT_WEIGHT = '600';
export const SUBTITLE_FONT_SIZE = 10;
export const SUBTITLE_FONT_WEIGHT = '600';
export const TIME_FONT_SIZE = 10;
export const TIME_FONT_WEIGHT = '500';
export const HANGUL_TIME_FONT_WEIGHT = '600'; // 시각 대신 "업데이트 전"이 오면 글꼴이 달라져 굵기도 따로 둠(임시 값)

// 일정이 없을 때의 안내 문구
export const EMPTY_FONT_SIZE = 12; // 임시 값
export const EMPTY_FONT_WEIGHT = '500'; // 임시 값
