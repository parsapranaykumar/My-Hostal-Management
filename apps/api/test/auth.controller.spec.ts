import { ForbiddenException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AuthController } from '../src/modules/auth/auth.controller';
import { SESSION_COOKIE } from '../src/modules/auth/auth.constants';
import { OwnerSessionGuard } from '../src/modules/auth/owner-session.guard';

describe('AuthController and OwnerSessionGuard', () => {
  it('sets a production cookie with HTTP-only, Secure, and SameSite=None flags', async () => {
    const auth = { login: jest.fn().mockResolvedValue({ owner: { role: 'OWNER' }, csrfToken: 'csrf', sessionToken: 'opaque-session' }) };
    const config = { getOrThrow: () => 'https://hostel.example', get: () => 'production' } as ConfigService;
    const controller = new AuthController(auth as never, config);
    const response = { cookie: jest.fn() } as unknown as Response;

    const result = await controller.login(
      { email: 'owner@example.com', password: 'test password' },
      { headers: { origin: 'https://hostel.example' } } as Request,
      response,
    );

    expect(result).not.toHaveProperty('data.sessionToken');
    expect(response.cookie).toHaveBeenCalledWith(
      SESSION_COOKIE,
      'opaque-session',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'none', path: '/api/v1' }),
    );
  });

  it('rejects requests from an unapproved origin before registering', async () => {
    const auth = { registerOwner: jest.fn() };
    const controller = new AuthController(auth as never, { getOrThrow: () => 'https://hostel.example' } as ConfigService);

    await expect(controller.register(
      { name: 'Owner', email: 'owner@example.com', password: 'test password' },
      { headers: { origin: 'https://unapproved.example' } } as Request,
    )).rejects.toBeInstanceOf(ForbiddenException);
    expect(auth.registerOwner).not.toHaveBeenCalled();
  });

  it('requires a session cookie for protected owner requests', async () => {
    const guard = new OwnerSessionGuard({ authenticate: jest.fn() } as never);
    const context = { switchToHttp: () => ({ getRequest: () => ({ headers: {}, method: 'GET' }) }) } as never;
    await expect(guard.canActivate(context)).rejects.toMatchObject({ getStatus: expect.any(Function) });
  });
});
