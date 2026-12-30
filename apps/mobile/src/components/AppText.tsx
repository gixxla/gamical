import { Text, type TextProps } from 'react-native';

// 앱의 모든 글자에 사용. 휴대폰의 글자 크기 설정을 따르지 않아 어느 기기에서나 시안과 같은 크기로 표시
export function AppText(props: TextProps) {
  return <Text allowFontScaling={false} {...props} />;
}
