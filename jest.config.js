module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/tests/setup.js'],
  transformIgnorePatterns: [
    '/node_modules/(?!(@react-native|react-native|@react-navigation|react-navigation|nanostores|@nanostores|@gorhom|@d11)/).*/',
  ],
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@d11/react-native-fast-image$': '<rootDir>/tests/fast-image.mock.tsx',
  },
  moduleFileExtensions: ['mock.ts', 'web.js', 'web.ts', 'js', 'json', 'jsx', 'ts', 'tsx'],
};
