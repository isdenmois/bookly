const inProduction = process.env.NODE_ENV === 'production';

module.exports = api => {
  api.cache.using(() => process.env.NODE_ENV);

  const config = {
    presets: [
      'module:@react-native/babel-preset',
      process.env.NODE_ENV === 'test' && ['@babel/preset-env', { targets: { node: 'current' } }],
    ].filter(preset => preset),

    plugins: [
      'module:react-native-dotenv',
      ['@babel/plugin-transform-flow-strip-types', { allowDeclareFields: true }],
      ['@babel/plugin-proposal-decorators', { legacy: true }],
      [
        'module-resolver',
        {
          root: ['./src'],
          alias: {
            api: './src/services/api',
          },
          extensions: ['.js', '.jsx', '.ts', '.tsx', '.android.js', '.android.tsx', '.ios.js', '.ios.tsx'],
        },
      ],
      ['react-native-unistyles/plugin', { root: 'src' }],
    ],
  };

  if (inProduction && !process.env.RN_SRC_EXT?.includes('e2e')) {
    config.plugins.push([
      'babel-plugin-jsx-remove-data-test-id',
      {
        attributes: 'testID',
      },
    ]);
  }

  // Worklets plugin has to be listed last.
  config.plugins.push('react-native-worklets/plugin');

  return config;
};
