/**
 * Jest config for Detox e2e tests. Kept separate from the root unit-test jest.config.js.
 * Run via `detox test -c android.emu.debug` (detox passes this config to jest).
 *
 * There is a single spec file: it is one app session whose blocks build on each
 * other (home marks a book read -> lists expects it later), so it cannot be
 * split across workers.
 */
module.exports = {
  rootDir: '..',
  roots: ['<rootDir>/e2e'],
  testMatch: ['**/*.spec.ts'],
  testTimeout: 120000,
  maxWorkers: 1,
  globalSetup: '<rootDir>/e2e/global-setup.js',
  globalTeardown: '<rootDir>/e2e/global-teardown.js',
  testEnvironment: 'detox/runners/jest/testEnvironment',
  reporters: ['detox/runners/jest/reporter'],
  transform: {
    '^.+\\.[tj]sx?$': 'babel-jest',
  },
  verbose: true,
};
