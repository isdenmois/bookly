import { UnistylesRuntime } from 'react-native-unistyles';

import { applyThemeMode } from '../mode';

describe('applyThemeMode', () => {
  beforeEach(() => {
    jest.spyOn(UnistylesRuntime, 'setAdaptiveThemes').mockImplementation(() => {});
    jest.spyOn(UnistylesRuntime, 'setTheme').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('pins the selected theme and disables adaptive mode', () => {
    applyThemeMode('dark');

    expect(UnistylesRuntime.setAdaptiveThemes).toHaveBeenCalledWith(false);
    expect(UnistylesRuntime.setTheme).toHaveBeenCalledWith('dark');
  });

  it('follows the device when the mode is auto', () => {
    applyThemeMode(null);

    expect(UnistylesRuntime.setAdaptiveThemes).toHaveBeenCalledWith(true);
    expect(UnistylesRuntime.setTheme).not.toHaveBeenCalled();
  });
});
