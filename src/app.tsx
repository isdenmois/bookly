import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableFreeze } from 'react-native-screens';
import { StyleSheet } from 'react-native-unistyles';

import { StatusBarColor } from '@/components/status-bar-color';
import { Root } from '@/navigation';
import { Initializator } from '@/services/initializator';

// Inactive stack screens and tabs are frozen by default instead of re-rendering
// in the background while a transition runs (react-native-screens >= 4).
enableFreeze();

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Initializator>
          <StatusBarColor />
          <Root />
        </Initializator>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
