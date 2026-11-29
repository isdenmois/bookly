const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withUnistylesConfig } = require('react-native-unistyles/metro');
const exclusionList = require('metro-config/private/defaults/exclusionList').default;

const defaultConfig = getDefaultConfig(__dirname);
const defaultSourceExts = defaultConfig.resolver.sourceExts;

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  resolver: {
    sourceExts: process.env.RN_SRC_EXT
      ? process.env.RN_SRC_EXT.split(',').concat(defaultSourceExts)
      : defaultSourceExts,
    blockList: exclusionList([
      // Ignore BBCode
      /node_modules\/bbcode-to-react\/(dist|lib\/tags)\/.*/,

      // Ignore git directories
      /.*\.git\/.*/,
      // Ignore android directories
      /.*\/app\/build\/.*/,
    ]),
  },
};

module.exports = withUnistylesConfig(mergeConfig(defaultConfig, config));
