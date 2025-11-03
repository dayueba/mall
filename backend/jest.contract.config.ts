import baseConfig from './jest.config.base';

export default {
  ...baseConfig,
  displayName: 'contract',
  testMatch: ['<rootDir>/tests/contract/**/*.spec.ts']
};

