import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import type { AuthenticatedRequest } from './auth.types';
import { AuthService } from './auth.service';
import { SESSION_COOKIE } from './auth.constants';

@Injectable()
export class OwnerSessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const sessionToken = readCookie(request.headers.cookie, SESSION_COOKIE);
    if (!sessionToken) {
      throw new UnauthorizedException({ code: 'AUTHENTICATION_REQUIRED', message: 'Please sign in to continue.' });
    }

    const identity = await this.auth.authenticate(sessionToken);
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method.toUpperCase())) {
      const suppliedCsrf = request.headers['x-csrf-token'];
      if (typeof suppliedCsrf !== 'string' || !this.auth.verifyCsrfToken(sessionToken, suppliedCsrf)) {
        throw new ForbiddenException({ code: 'CSRF_INVALID', message: 'The request could not be verified.' });
      }
    }

    request.owner = identity.owner;
    request.csrfToken = identity.csrfToken;
    return true;
  }
}

export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const entry of header.split(';')) {
    const separator = entry.indexOf('=');
    if (separator < 0 || entry.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(entry.slice(separator + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}
