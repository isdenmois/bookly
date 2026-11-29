// Unistyles must be configured before any component module is imported.
import './src/styles/unistyles';
import { AppRegistry, LogBox } from 'react-native';

import { name as appName } from './app.json';
import { IS_E2E } from './src/services/config';

LogBox.ignoreLogs(['Non-serializable values were found']);

// In e2e builds the LogBox "Open debugger" banner covers the tab bar and
// swallows taps -- silence it entirely.
if (IS_E2E) {
  LogBox.ignoreAllLogs();
}

AppRegistry.registerComponent(appName, () => require('./src/app').default);
