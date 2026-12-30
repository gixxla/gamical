import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DEV_GAME_SETTINGS } from './dev/gameSettings';
import { useSchedule } from './schedule/useSchedule';
import { HomeScreen } from './screens/home/HomeScreen';

export default function App() {
  const data = useSchedule();
  return (
    <SafeAreaProvider>
      {data && <HomeScreen data={data} gameSettings={DEV_GAME_SETTINGS} />}
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
