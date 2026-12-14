import { createHash, randomUUID } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import type { AuthUserPayload } from '../../shared/decorators/current-user.decorator.js';
import { PrismaService } from '../../shared/prisma/prisma.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  role: true,
  tipo: true,
  empresa: true,
  slug: true,
  sector: true,
  location: true,
  nit: true,
  phone: true,
  employees: true,
  capacity: true,
  description: true,
  verified: true,
  newCompany: true,
  createdAt: true,
} as const;

const REFRESH_TTL_DAYS = 7;

function slugify(value: string): string {
  const base = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return base || 'empresa';
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con ese correo.',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const slug = await this.generateUniqueSlug(dto.empresa);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        tipo: dto.tipo,
        empresa: dto.empresa,
        slug,
        sector: dto.sector,
        location: dto.location,
        nit: dto.tipo === 'empresa' ? (dto.nit ?? null) : null,
        phone: dto.phone,
        employees: dto.employees || null,
        description: dto.description || null,
        verified: false,
        newCompany: dto.tipo === 'empresa',
      },
      select: SAFE_USER_SELECT,
    });

    const tokens = await this.issueTokenPair(user);
    return { user, ...tokens };
  }

  async login(dto: LoginDto) {
    const record = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: {
        ...SAFE_USER_SELECT,
        passwordHash: true,
      },
    });

    if (!record) {
      throw new UnauthorizedException('Credenciales incorrectas.');
    }

    const matches = await bcrypt.compare(dto.password, record.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Credenciales incorrectas.');
    }

    const { passwordHash: _omitted, ...user } = record;
    const tokens = await this.issueTokenPair(user);
    return { user, ...tokens };
  }

  async refresh(refreshToken?: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token ausente.');
    }

    const refreshSecret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');
    try {
      await this.jwtService.verifyAsync(refreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado.');
    }

    const tokenHash = hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: SAFE_USER_SELECT } },
    });

    if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) {
      throw new UnauthorizedException('Sesión revocada o expirada.');
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const tokens = await this.issueTokenPair(stored.user);
    return { user: stored.user, ...tokens };
  }

  async logout(refreshToken?: string) {
    if (!refreshToken) return;
    const tokenHash = hashToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async me(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: SAFE_USER_SELECT,
    });
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado.');
    }
    return user;
  }

  private async issueTokenPair(user: {
    id: number;
    email: string;
    role: 'USER' | 'ADMIN';
    verified: boolean;
  }) {
    const payload: AuthUserPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      verified: user.verified,
    };

    const accessSecret = this.config.getOrThrow<string>('JWT_ACCESS_SECRET');
    const refreshSecret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: accessSecret,
        expiresIn: '15m',
      }),
      this.jwtService.signAsync(
        { ...payload, jti: randomUUID() },
        {
          secret: refreshSecret,
          expiresIn: `${REFRESH_TTL_DAYS}d`,
        },
      ),
    ]);

    const expiresAt = new Date(
      Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
    );

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt,
      },
    });

    return { accessToken, refreshToken };
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    const base = slugify(name);
    const existing = await this.prisma.user.findUnique({
      where: { slug: base },
      select: { id: true },
    });
    if (!existing) return base;

    for (let i = 2; i < 50; i += 1) {
      const candidate = `${base}-${i}`;
      const taken = await this.prisma.user.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });
      if (!taken) return candidate;
    }

    return `${base}-${Date.now()}`;
  }
}
