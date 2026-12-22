import { StatusBar } from 'expo-status-bar';

import { CalendarScrollCheckScreen } from './spike/calendar-scroll/CalendarScrollCheckScreen';

export default function App() {
  return (
    <>
      <CalendarScrollCheckScreen />
      <StatusBar style="dark" />
    </>
  );
}
