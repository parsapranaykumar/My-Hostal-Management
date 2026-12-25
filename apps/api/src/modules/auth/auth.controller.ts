import { Body, Controller, ForbiddenException, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { LoginDto } from './dto/login.dto';
import { RegisterOwnerDto } from './dto/register-owner.dto';
import { AuthService } from './auth.service';
import { SESSION_COOKIE } from './auth.constants';
import type { AuthenticatedRequest } from './auth.types';
import { OwnerSessionGuard, readCookie } from './owner-session.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post('register')
  async register(@Body() body: RegisterOwnerDto, @Req() request: Request) {
    assertAllowedOrigin(request, this.config.getOrThrow<string>('FRONTEND_URL'));
    const data = await this.auth.registerOwner(body);
    return { success: true, message: 'Owner registered successfully.', data };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: LoginDto, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    assertAllowedOrigin(request, this.config.getOrThrow<string>('FRONTEND_URL'));
    const result = await this.auth.login(body);
    response.cookie(SESSION_COOKIE, result.sessionToken, cookieOptions(this.config));
    return { success: true, message: 'Signed in successfully.', data: { user: result.owner, csrfToken: result.csrfToken } };
  }

  @Get('me')
  @UseGuards(OwnerSessionGuard)
  @ApiCookieAuth('mhm_session')
  getCurrentOwner(@Req() request: AuthenticatedRequest) {
    return { success: true, data: { user: request.owner, csrfToken: request.csrfToken } };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    assertAllowedOrigin(request, this.config.getOrThrow<string>('FRONTEND_URL'));
    const sessionToken = readCookie(request.headers.cookie, SESSION_COOKIE);
    const csrfHeader = request.headers['x-csrf-token'];
    await this.auth.logout(sessionToken, typeof csrfHeader === 'string' ? csrfHeader : undefined);
    response.clearCookie(SESSION_COOKIE, cookieOptions(this.config));
    return { success: true, message: 'Signed out successfully.' };
  }
}

function cookieOptions(config: ConfigService) {
  const production = config.get<string>('NODE_ENV') === 'production';
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? ('none' as const) : ('lax' as const),
    path: '/api/v1',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function assertAllowedOrigin(request: Request, frontendUrl: string): void {
  const origin = request.headers.origin;
  let allowedOrigin: string;
  try {
    allowedOrigin = new URL(frontendUrl).origin;
  } catch {
    throw new Error('FRONTEND_URL must be a valid origin.');
  }
  if (!origin || origin !== allowedOrigin) {
    throw new ForbiddenException({ code: 'ORIGIN_NOT_ALLOWED', message: 'The request origin is not allowed.' });
  }
}
