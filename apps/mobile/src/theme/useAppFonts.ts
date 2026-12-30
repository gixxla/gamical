import { useFonts } from 'expo-font';
import { useEffect } from 'react';

import { FONT_FILES } from './fonts';

// 글꼴을 다 불러왔거나 실패하면 true. 실패해도 기본 글꼴로 화면을 보여 주기 위함
export function useAppFonts(): boolean {
  const [isLoaded, error] = useFonts(FONT_FILES);

  useEffect(() => {
    if (error) console.error(error);
  }, [error]);

  return isLoaded || error !== null;
}
