/**
 * Single source of truth for every design token in the app.
 *
 * Rules:
 * - feature code never sees raw palette names or hex values;
 * - light and dark expose exactly the same keys (enforced by `AppTheme`);
 * - if a new semantic role is needed, add it to both themes and to the type.
 */

const fonts = {
  regular: 'sans-serif',
  medium: 'sans-serif-medium',
  light: 'sans-serif-light',
} as const;

const lightColors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EEEFF8',
  surfaceAlt: '#EEEEEE',
  surfaceCard: '#FBFCF9',
  surfaceSection: '#F6F5F2',
  surfaceEmpty: '#EEEFF8',
  surfaceHeader: '#6B6E8D',
  inputBackground: '#F5F5F5',

  textPrimary: '#051033',
  textSecondary: '#757575',
  textDisabled: '#B8B8B8',
  textInverse: '#FFFFFF',
  textOnImage: '#FBFCF9',
  textBody: '#454754',
  textSubtle: '#474B6D',
  textMuted: '#90A4AE',
  textLink: '#4E342E',

  primary: '#57B5AC',
  primaryContrast: '#FFFFFF',
  accent: '#F57C00',
  danger: '#F44336',
  success: '#1B976D',
  link: '#0D47A1',
  star: '#FF9032',

  border: '#CCD5EA',
  overlay: 'rgba(0,0,0,0.5)',
  scrim: '#000000',
  warningSurface: '#FFE0B2',
  iconMuted: '#EEEFF8',
  highlight: '#FFDE03',
  highlightContrast: '#000000',
  borderSoft: 'rgba(0,0,0,0.13)',
  borderMedium: 'rgba(0,0,0,0.2)',
} as const;

type Colors = { [K in keyof typeof lightColors]: string };

export type AppTheme = {
  colors: Colors;
  fonts: typeof fonts;
  spacing: {
    xxs: number;
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    '2xl': number;
    '3xl': number;
    '4xl': number;
  };
  radii: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    pill: number;
  };
  typography: {
    display: { fontSize: number; lineHeight: number; fontFamily: string };
    heading: { fontSize: number; lineHeight: number };
    title: { fontSize: number; lineHeight: number };
    body: { fontSize: number; lineHeight: number };
    bodySm: { fontSize: number; lineHeight: number };
    caption: { fontSize: number; lineHeight: number };
    captionSm: { fontSize: number; lineHeight: number };
    button: { fontSize: number; lineHeight: number; fontFamily: string };
    tile: { fontSize: number; lineHeight: number };
  };
  avatarPalette: readonly string[];
};

const spacing: AppTheme['spacing'] = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
};

const radii: AppTheme['radii'] = { xs: 5, sm: 10, md: 15, lg: 20, pill: 999 };

const typography: AppTheme['typography'] = {
  display: { fontSize: 24, lineHeight: 28, fontFamily: fonts.medium },
  heading: { fontSize: 21, lineHeight: 25 },
  title: { fontSize: 20, lineHeight: 24 },
  body: { fontSize: 16, lineHeight: 22 },
  bodySm: { fontSize: 14, lineHeight: 18 },
  caption: { fontSize: 12, lineHeight: 16 },
  captionSm: { fontSize: 11, lineHeight: 14 },
  button: { fontSize: 16, lineHeight: 19, fontFamily: fonts.medium },
  tile: { fontSize: 18, lineHeight: 20 },
};

export const avatarPalette = [
  '#EF5350',
  '#EC407A',
  '#AB47BC',
  '#7E57C2',
  '#42A5F5',
  '#26A69A',
  '#66BB6A',
  '#D4E157',
  '#FFCA28',
  '#FF7043',
  '#8D6E63',
  '#BDBDBD',
];

/** Fixed decorative colours used by the login illustration. */
export const loginPalette = {
  tealLight: '#71bac4',
  tealDark: '#20455b',
  navy: '#1c3a4c',
  teal: '#2f9fad',
  orange: '#f1631f',
  mint: '#b8e6e3',
} as const;

export const lightTheme: AppTheme = {
  colors: lightColors,
  fonts,
  spacing,
  radii,
  typography,
  avatarPalette,
};

export const darkTheme: AppTheme = {
  colors: {
    background: '#13131A',
    surface: '#1F2125',
    surfaceElevated: '#22222F',
    surfaceMuted: '#292932',
    surfaceAlt: '#3F434A',
    surfaceCard: '#3F434A',
    surfaceSection: '#22222F',
    surfaceEmpty: '#F0F0F0',
    surfaceHeader: '#13131A',
    inputBackground: '#292932',

    textPrimary: '#FAFAFB',
    textSecondary: '#898993',
    textDisabled: '#47474D',
    textInverse: '#FAFAFB',
    textOnImage: '#FAFAFB',
    textBody: '#F4EDEA',
    textSubtle: '#FAFAFB',
    textMuted: '#8E8E98',
    textLink: '#8E8E98',

    primary: '#DF6448',
    primaryContrast: '#FAFAFB',
    accent: '#F0F0F0',
    danger: '#F44336',
    success: '#1B976D',
    link: '#357AE9',
    star: '#FAFAFB',

    border: '#404040',
    overlay: 'rgba(0,0,0,0.5)',
    scrim: '#000000',
    warningSurface: '#1B976D',
    iconMuted: '#F0F0F0',
    highlight: '#FFDE03',
    highlightContrast: '#000000',
    borderSoft: 'rgba(0,0,0,0.13)',
    borderMedium: 'rgba(0,0,0,0.2)',
  },
  fonts,
  spacing,
  radii,
  typography,
  avatarPalette,
};

export type ColorToken = keyof AppTheme['colors'];
