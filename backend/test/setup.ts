import { beforeAll, afterAll, beforeEach } from 'vitest';

// Global test setup
beforeAll(() => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'file:./test.db';
  process.env.ADMIN_SECRET = 'test-admin-secret';
});

afterAll(() => {
  // Cleanup
});

beforeEach(() => {
  // Reset mocks before each test
});
