import { StatusBarColor } from 'components/status-bar-color';
import { ThemeProvider } from 'components/theme';
import { Root } from 'navigation';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Initializator } from 'services/initializator';
import { ColorSchemeProvider } from 'utils/dynamic';
import { MultiProvider } from 'utils/multi-provider';

const providers = [ThemeProvider, ColorSchemeProvider];

export default function App() {
  return (
    <GestureHandlerRootView {...({ style: { flex: 1 } } as any)}>
      <MultiProvider providers={providers}>
        <Initializator>
          <StatusBarColor />
          <Root />
        </Initializator>
      </MultiProvider>
    </GestureHandlerRootView>
  );
}
