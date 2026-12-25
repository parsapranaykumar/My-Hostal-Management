import { BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { compare, hash } from 'bcryptjs';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Model, Types } from 'mongoose';
import { SESSION_DURATION_MS } from './auth.constants';
import { RegisterOwnerDto } from './dto/register-owner.dto';
import { LoginDto } from './dto/login.dto';
import { AuthSession } from './schemas/session.schema';
import { Business } from './schemas/business.schema';
import { User } from './schemas/user.schema';
import type { AuthenticatedOwner, SessionIdentity } from './auth.types';

const PASSWORD_COST = 12;
const INVALID_CREDENTIALS = 'Email or password is incorrect.';

@Injectable()
export class AuthService {
  private readonly sessionSecret: string;
  private readonly dummyPasswordHash = hash('not-a-real-account-password', PASSWORD_COST);

  constructor(
    @InjectModel(User.name) private readonly users: Model<User>,
    @InjectModel(Business.name) private readonly businesses: Model<Business>,
    @InjectModel(AuthSession.name) private readonly sessions: Model<AuthSession>,
    config: ConfigService,
  ) {
    this.sessionSecret = config.getOrThrow<string>('SESSION_SECRET');
  }

  async onModuleInit(): Promise<void> {
    await Promise.all([this.users.createIndexes(), this.businesses.createIndexes(), this.sessions.createIndexes()]);
  }

  async registerOwner(input: RegisterOwnerDto): Promise<{ userId: string; role: 'OWNER' }> {
    const email = normalizeEmail(input.email);
    const name = input.name.trim();
    assertPasswordSize(input.password);

    if (await this.users.exists({ email })) {
      throw new ConflictException({ code: 'EMAIL_ALREADY_REGISTERED', message: 'An account with this email already exists.' });
    }

    const passwordHash = await hash(input.password, PASSWORD_COST);
    const ownerUserId = new Types.ObjectId();
    const businessId = new Types.ObjectId();
    const mongoSession = await this.users.db.startSession();

    try {
      await mongoSession.withTransaction(async () => {
        await this.users.create(
          [{ _id: ownerUserId, businessId, name, email, passwordHash, role: 'OWNER', assignedBranchId: null, permissions: [], isActive: true }],
          { session: mongoSession },
        );
        await this.businesses.create(
          [{ _id: businessId, ownerUserId, businessName: `${name}'s Hostel` }],
          { session: mongoSession },
        );
      });
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new ConflictException({ code: 'EMAIL_ALREADY_REGISTERED', message: 'An account with this email already exists.' });
      }
      throw error;
    } finally {
      await mongoSession.endSession();
    }

    return { userId: ownerUserId.toString(), role: 'OWNER' };
  }

  async login(input: LoginDto): Promise<{ owner: AuthenticatedOwner; csrfToken: string; sessionToken: string }> {
    assertPasswordSize(input.password);
    const email = normalizeEmail(input.email);
    const user = await this.users.findOne({ email }).select('+passwordHash').exec();
    const candidateHash = user?.passwordHash ?? (await this.dummyPasswordHash);
    const passwordMatches = await compare(input.password, candidateHash);

    if (!user || !passwordMatches || !user.isActive || user.role !== 'OWNER') {
      throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS', message: INVALID_CREDENTIALS });
    }

    const sessionToken = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await this.sessions.create({
      userId: user._id,
      tokenHash: this.hashSessionToken(sessionToken),
      expiresAt,
      lastActivityAt: new Date(),
    });

    return { owner: toOwner(user), csrfToken: this.createCsrfToken(sessionToken), sessionToken };
  }

  async authenticate(sessionToken: string): Promise<SessionIdentity> {
    const now = new Date();
    const tokenHash = this.hashSessionToken(sessionToken);
    const session = await this.sessions.findOne({ tokenHash, expiresAt: { $gt: now } }).exec();
    if (!session) throw new UnauthorizedException({ code: 'SESSION_EXPIRED', message: 'Your session has expired. Please sign in again.' });

    const user = await this.users.findById(session.userId).exec();
    if (!user || !user.isActive || user.role !== 'OWNER') {
      await this.sessions.deleteOne({ _id: session._id }).exec();
      throw new UnauthorizedException({ code: 'SESSION_INVALID', message: 'Your session is no longer valid. Please sign in again.' });
    }

    session.expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    session.lastActivityAt = now;
    await session.save();

    return { userId: user._id, owner: toOwner(user), csrfToken: this.createCsrfToken(sessionToken) };
  }

  async logout(sessionToken: string | undefined, csrfToken: string | undefined): Promise<void> {
    if (!sessionToken) return;
    const tokenHash = this.hashSessionToken(sessionToken);
    const session = await this.sessions.findOne({ tokenHash }).exec();
    if (!session) return;
    if (!csrfToken || !constantTimeEqual(csrfToken, this.createCsrfToken(sessionToken))) {
      throw new ForbiddenException({ code: 'CSRF_INVALID', message: 'The request could not be verified.' });
    }
    await this.sessions.deleteOne({ _id: session._id }).exec();
  }

  createCsrfToken(sessionToken: string): string {
    return createHmac('sha256', this.sessionSecret).update(`csrf:${sessionToken}`).digest('base64url');
  }

  verifyCsrfToken(sessionToken: string, csrfToken: string): boolean {
    return constantTimeEqual(csrfToken, this.createCsrfToken(sessionToken));
  }

  private hashSessionToken(sessionToken: string): string {
    return createHmac('sha256', this.sessionSecret).update(`session:${sessionToken}`).digest('hex');
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function assertPasswordSize(password: string): void {
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new BadRequestException({ code: 'PASSWORD_TOO_LONG', message: 'Password must be no more than 72 bytes.' });
  }
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

function constantTimeEqual(left: string, right: string): boolean {
  const leftBytes = Buffer.from(left);
  const rightBytes = Buffer.from(right);
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

function toOwner(user: User & { _id: Types.ObjectId }): AuthenticatedOwner {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: 'OWNER',
    businessId: user.businessId.toString(),
    assignedBranchId: null,
    permissions: [],
  };
}
