import baseConfig from './jest.config.base';

export default {
  ...baseConfig,
  displayName: 'integration',
  testTimeout: 60000,
  testMatch: ['<rootDir>/tests/integration/**/*.spec.ts']
};

