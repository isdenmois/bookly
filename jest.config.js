module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['react-native-unistyles/mocks', '<rootDir>/tests/unistyles.setup.js', '<rootDir>/tests/setup.js'],
  // e2e specs run under their own config (e2e/jest.config.js) via detox
  testPathIgnorePatterns: ['<rootDir>/e2e/'],
  transformIgnorePatterns: [
    '/node_modules/(?!(@react-native|react-native|@react-navigation|react-navigation|nanostores|@nanostores|@gorhom|@d11)/).*/',
  ],
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@d11/react-native-fast-image$': '<rootDir>/tests/fast-image.mock.tsx',
  },
  moduleFileExtensions: ['mock.ts', 'js', 'json', 'jsx', 'ts', 'tsx'],
};
