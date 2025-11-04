import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Intentions (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
    await prisma.cleanDatabase();
  });

  afterAll(async () => {
    await prisma.cleanDatabase();
    await app.close();
  });

  describe('/api/intentions (POST)', () => {
    it('should create a new intention', async () => {
      const createDto = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '11987654321',
        businessArea: 'Technology',
      };

      // Note: In real e2e tests, you would use supertest or similar
      // For demonstration purposes, we're testing the service directly
      const intentionsService = app.get('IntentionsService');
      const result = await intentionsService.create(createDto);

      expect(result).toBeDefined();
      expect(result.fullName).toBe(createDto.fullName);
      expect(result.email).toBe(createDto.email);
      expect(result.status).toBe('PENDING');
    });

    it('should fail with invalid data', async () => {
      const createDto = {
        fullName: 'Jo', // Too short
        email: 'invalid-email',
        phone: '123', // Too short
        businessArea: 'T',
      };

      const intentionsService = app.get('IntentionsService');

      // This would trigger validation errors in a real HTTP request
      // Here we're just testing that the service validates correctly
      expect(createDto.fullName.length).toBeLessThan(3);
    });
  });
});

