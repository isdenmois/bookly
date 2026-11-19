module.exports = {
  extends: ['@react-native', 'prettier'],
  rules: {
    'linebreak-style': 0,
    'jsx-quotes': ['error', 'prefer-single'],
    'react-hooks/exhaustive-deps': ['warn'],
    curly: 0,
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: '@shopify/restyle',
            message: 'Restyle was removed. Use react-native-unistyles and the tokens from styles/themes.',
          },
          {
            name: 'rn-classnames',
            message: 'Use plain style arrays: style={[styles.row, active && styles.rowActive]}.',
          },
          {
            name: 'react-native-navigation-bar-color',
            message: 'Edge-to-edge is enabled. Use the StatusBar API and safe-area insets.',
          },
          {
            name: 'utils/dynamic',
            message: 'DynamicStyleSheet was removed. Use StyleSheet from react-native-unistyles.',
          },
          {
            name: 'types/colors',
            message: "Raw palette names were removed. Use the theme's semantic colours.",
          },
          {
            name: 'components/theme',
            message: 'The Restyle theme provider was removed. Use react-native-unistyles.',
          },
        ],
      },
    ],
    'no-restricted-syntax': [
      'error',
      {
        selector: "ImportDeclaration[source.value='react-native'] ImportSpecifier[imported.name='StyleSheet']",
        message: "Import StyleSheet from 'react-native-unistyles', not from 'react-native'.",
      },
      {
        selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
        message: 'Design tokens live in src/styles/themes.ts. Use theme.colors.* instead of a hex literal.',
      },
    ],
  },
  overrides: [
    {
      files: ['src/styles/**/*.ts'],
      rules: {
        'no-restricted-syntax': 0,
      },
    },
    {
      files: ['**/*.test.ts', '**/*.test.tsx'],
      env: {
        jest: true,
      },
      plugins: ['jest'],
      rules: {
        'jest/no-disabled-tests': 'warn',
        'jest/no-focused-tests': 'error',
        'jest/no-identical-title': 'error',
        'jest/prefer-to-have-length': 'warn',
        'jest/valid-expect': 'error',
      },
    },
  ],
};
