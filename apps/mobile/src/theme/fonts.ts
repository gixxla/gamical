// 어떤 텍스트에 어느 글꼴을 쓰는지는 design-rules.md 글꼴
export const FONTS = {
  wantedSans: 'WantedSans',
  rubik: 'Rubik',
} as const;

// 파일 하나에 모든 굵기가 들어 있는 가변 글꼴. 굵기는 fontWeight로 선택
export const FONT_FILES = {
  [FONTS.wantedSans]: require('../../assets/fonts/wantedSans/WantedSans-Variable.ttf'),
  [FONTS.rubik]: require('../../assets/fonts/rubik/Rubik-Variable.ttf'),
};
