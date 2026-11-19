import { darkTheme, lightTheme } from '../themes';

const collections = ['colors', 'spacing', 'radii', 'typography', 'fonts'] as const;

describe('themes', () => {
  it.each(collections)('%s has the same keys in light and dark', collection => {
    expect(Object.keys(lightTheme[collection]).sort()).toEqual(Object.keys(darkTheme[collection]).sort());
  });

  it('keeps every colour value a string', () => {
    for (const [name, value] of Object.entries(darkTheme.colors)) {
      expect(typeof value).toBe('string');
      expect(value).toBeTruthy();
      expect(name).toBeTruthy();
    }
  });

  it('shares the fixed avatar palette across themes', () => {
    expect(darkTheme.avatarPalette).toEqual(lightTheme.avatarPalette);
  });
});
