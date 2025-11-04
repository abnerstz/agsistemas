import { beforeAll, afterAll } from 'vitest';

// E2E test setup
beforeAll(async () => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = 'file:./test-e2e.db';
  process.env.ADMIN_SECRET = 'test-e2e-admin-secret';
});

afterAll(async () => {
  // Cleanup
});

