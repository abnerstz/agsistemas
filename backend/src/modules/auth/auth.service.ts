import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './strategies/jwt.strategy';
import { UserRole } from '../../common/enums';

const SALT_ROUNDS = 10;
const ACCESS_TOKEN_EXPIRATION = '15m';
const REFRESH_TOKEN_EXPIRATION = '7d';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
      id: string;
      email: string;
      role: string;
      member?: {
        id: string;
        fullName: string;
      };
    };
  }> {
    const { email, password } = loginDto;

    try {
      const user = await this.prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: {
          member: {
            select: {
              id: true,
              fullName: true,
              status: true,
            },
          },
        },
      });

      if (!user) {
        throw new UnauthorizedException('Email ou senha incorretos');
      }

      if (!user.passwordHash) {
        throw new UnauthorizedException(
          'Usuário não possui senha cadastrada. Por favor, use o fluxo de registro.',
        );
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Email ou senha incorretos');
      }

      if (user.member && user.member.status !== 'ACTIVE') {
        throw new UnauthorizedException(`Conta ${user.member.status.toLowerCase()}`);
      }

      const tokens = await this.generateTokens(user.id, user.email, user.role);

      return {
        ...tokens,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          member: user.member
            ? {
                id: user.member.id,
                fullName: user.member.fullName,
              }
            : undefined,
        },
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException('Erro ao fazer login');
    }
  }

  async register(registerDto: RegisterDto): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
      id: string;
      email: string;
      role: string;
      member?: {
        id: string;
        fullName: string;
      };
    };
  }> {
    const { email, password } = registerDto;

    try {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (existingUser) {
        throw new ConflictException('Email já cadastrado');
      }

      if (password.length < 6) {
        throw new BadRequestException('Senha deve ter no mínimo 6 caracteres');
      }

      const existingMember = await this.prisma.member.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          fullName: true,
          status: true,
        },
      });

      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

      const user = await this.prisma.user.create({
        data: {
          email: email.toLowerCase(),
          passwordHash,
          role: UserRole.MEMBER,
          memberId: existingMember?.id || null,
        },
        include: {
          member: {
            select: {
              id: true,
              fullName: true,
              status: true,
            },
          },
        },
      });

      const tokens = await this.generateTokens(user.id, user.email, user.role);

      return {
        ...tokens,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          member: user.member
            ? {
                id: user.member.id,
                fullName: user.member.fullName,
              }
            : undefined,
        },
      };
    } catch (error) {
      if (error instanceof ConflictException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Erro ao registrar usuário');
    }
  }

  async refresh(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'refresh-secret',
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Usuário não encontrado');
      }

      return this.generateTokens(user.id, user.email, user.role);
    } catch (error) {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }
  }

  async validateToken(token: string): Promise<{
    valid: boolean;
    user?: {
      id: string;
      email: string;
      role: string;
    };
  }> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);

      return {
        valid: true,
        user: {
          id: payload.sub,
          email: payload.email,
          role: payload.role,
        },
      };
    } catch (error) {
      return { valid: false };
    }
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<{ success: boolean }> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException('Usuário não encontrado');
      }

      if (user.passwordHash) {
        const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isPasswordValid) {
          throw new UnauthorizedException('Senha atual incorreta');
        }
      }

      if (newPassword.length < 6) {
        throw new BadRequestException('Nova senha deve ter no mínimo 6 caracteres');
      }

      const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

      await this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
      });

      return { success: true };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Erro ao alterar senha');
    }
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
      sub: userId,
      email,
      role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: ACCESS_TOKEN_EXPIRATION,
        secret: process.env.JWT_SECRET || 'default-secret',
      }),
      this.jwtService.signAsync(payload, {
        expiresIn: REFRESH_TOKEN_EXPIRATION,
        secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'refresh-secret',
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}
