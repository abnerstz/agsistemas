import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

// Mock bcrypt
vi.mock('bcrypt', () => ({
  hash: vi.fn(),
  compare: vi.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaService;
  let jwtService: JwtService;

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
    } as unknown as PrismaService;

    jwtService = {
      signAsync: vi.fn(),
      verifyAsync: vi.fn(),
    } as unknown as JwtService;

    service = new AuthService(prisma, jwtService);
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        passwordHash: 'hashed-password',
        role: 'MEMBER',
        member: {
          id: 'member-1',
          fullName: 'Test User',
          status: 'ACTIVE',
        },
      };

      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as never);
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
      vi.spyOn(jwtService, 'signAsync')
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.login({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe('test@example.com');
    });

    it('should throw UnauthorizedException with invalid email', async () => {
      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);

      await expect(
        service.login({
          email: 'wrong@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException with invalid password', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        passwordHash: 'hashed-password',
        role: 'MEMBER',
      };

      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as never);
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(
        service.login({
          email: 'test@example.com',
          password: 'wrongpassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if member is not active', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        passwordHash: 'hashed-password',
        role: 'MEMBER',
        member: {
          id: 'member-1',
          fullName: 'Test User',
          status: 'SUSPENDED',
        },
      };

      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as never);
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);

      await expect(
        service.login({
          email: 'test@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashed-password' as never);
      vi.spyOn(prisma.user, 'create').mockResolvedValue({
        id: 'user-1',
        email: 'new@example.com',
        passwordHash: 'hashed-password',
        role: 'MEMBER',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as never);
      vi.spyOn(jwtService, 'signAsync')
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');

      const result = await service.register({
        email: 'new@example.com',
        password: 'password123',
        fullName: 'New User',
      });

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe('new@example.com');
    });

    it('should throw ConflictException if email already exists', async () => {
      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: 'user-1',
        email: 'existing@example.com',
      } as never);

      await expect(
        service.register({
          email: 'existing@example.com',
          password: 'password123',
          fullName: 'Test User',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('refresh', () => {
    it('should refresh tokens successfully', async () => {
      const mockPayload = {
        sub: 'user-1',
        email: 'test@example.com',
        role: 'MEMBER',
      };

      vi.spyOn(jwtService, 'verifyAsync').mockResolvedValue(mockPayload as never);
      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        role: 'MEMBER',
      } as never);
      vi.spyOn(jwtService, 'signAsync')
        .mockResolvedValueOnce('new-access-token')
        .mockResolvedValueOnce('new-refresh-token');

      const result = await service.refresh('valid-refresh-token');

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
    });

    it('should throw UnauthorizedException with invalid refresh token', async () => {
      vi.spyOn(jwtService, 'verifyAsync').mockRejectedValue(new Error('Invalid token'));

      await expect(service.refresh('invalid-token')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        passwordHash: 'old-hashed-password',
        role: 'MEMBER',
      };

      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as never);
      vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
      vi.mocked(bcrypt.hash).mockResolvedValue('new-hashed-password' as never);
      vi.spyOn(prisma.user, 'update').mockResolvedValue(mockUser as never);

      const result = await service.changePassword('user-1', 'oldPassword', 'newPassword123');

      expect(result.success).toBe(true);
    });

    it('should throw UnauthorizedException with wrong current password', async () => {
      const mockUser = {
        id: 'user-1',
        passwordHash: 'hashed-password',
      };

      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as never);
      vi.mocked(bcrypt.compare).mockResolvedValue(false as never);

      await expect(
        service.changePassword('user-1', 'wrongPassword', 'newPassword123'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw NotFoundException if user does not exist', async () => {
      vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);

      await expect(
        service.changePassword('user-1', 'oldPassword', 'newPassword123'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('validateToken', () => {
    it('should validate token successfully', async () => {
      const mockPayload = {
        sub: 'user-1',
        email: 'test@example.com',
        role: 'MEMBER',
      };

      vi.spyOn(jwtService, 'verifyAsync').mockResolvedValue(mockPayload as never);

      const result = await service.validateToken('valid-token');

      expect(result.valid).toBe(true);
      expect(result.user).toBeDefined();
      expect(result.user?.email).toBe('test@example.com');
    });

    it('should return invalid for invalid token', async () => {
      vi.spyOn(jwtService, 'verifyAsync').mockRejectedValue(new Error('Invalid token'));

      const result = await service.validateToken('invalid-token');

      expect(result.valid).toBe(false);
      expect(result.user).toBeUndefined();
    });
  });
});
