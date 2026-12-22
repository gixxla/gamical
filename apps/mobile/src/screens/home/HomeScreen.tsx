import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';

export function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text>Gamical</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
});
