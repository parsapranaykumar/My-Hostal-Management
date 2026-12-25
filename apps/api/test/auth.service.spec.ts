import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { hash } from 'bcryptjs';
import type { ConfigService } from '@nestjs/config';
import type { Model } from 'mongoose';
import { AuthService } from '../src/modules/auth/auth.service';
import { AuthSession } from '../src/modules/auth/schemas/session.schema';
import { Business } from '../src/modules/auth/schemas/business.schema';
import { User } from '../src/modules/auth/schemas/user.schema';

describe('AuthService', () => {
  const ownerId = { toString: () => 'owner-id' };
  const businessId = { toString: () => 'business-id' };
  const owner = {
    _id: ownerId,
    businessId,
    name: 'Asha Owner',
    email: 'asha@example.com',
    passwordHash: '',
    role: 'OWNER' as const,
    assignedBranchId: null,
    permissions: [],
    isActive: true,
  };

  let service: AuthService;
  let userFns: {
    exists: jest.Mock;
    create: jest.Mock;
    createIndexes: jest.Mock;
    db: { startSession: jest.Mock };
    findOne: jest.Mock;
    findById: jest.Mock;
  };
  let businessFns: { create: jest.Mock; createIndexes: jest.Mock };
  let sessionFns: { create: jest.Mock; createIndexes: jest.Mock; findOne?: jest.Mock; deleteOne?: jest.Mock };

  beforeAll(async () => {
    owner.passwordHash = await hash('Owner password 123!', 4);
  });

  beforeEach(() => {
    const transaction = {
      withTransaction: jest.fn(async (callback: () => Promise<void>) => callback()),
      endSession: jest.fn(),
    };
    userFns = {
      exists: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue([owner]),
      createIndexes: jest.fn().mockResolvedValue(undefined),
      db: { startSession: jest.fn().mockResolvedValue(transaction) },
      findOne: jest.fn(),
      findById: jest.fn(),
    };
    businessFns = { create: jest.fn().mockResolvedValue([]), createIndexes: jest.fn().mockResolvedValue(undefined) };
    sessionFns = { create: jest.fn().mockResolvedValue(undefined), createIndexes: jest.fn().mockResolvedValue(undefined) };
    service = new AuthService(
      userFns as unknown as Model<User>,
      businessFns as unknown as Model<Business>,
      sessionFns as unknown as Model<AuthSession>,
      { getOrThrow: () => 'test-session-secret-that-is-at-least-sixty-four-characters-long' } as ConfigService,
    );
  });

  it('registers an owner, hashes the password, and creates the business in one transaction', async () => {
    const result = await service.registerOwner({ name: ' Asha Owner ', email: 'ASHA@example.com', password: 'Owner password 123!' });

    expect(result).toMatchObject({ role: 'OWNER' });
    expect(userFns.create).toHaveBeenCalledWith(
      [expect.objectContaining({ email: 'asha@example.com', role: 'OWNER', name: 'Asha Owner' })],
      expect.objectContaining({ session: expect.any(Object) }),
    );
    const savedUser = userFns.create.mock.calls[0][0][0] as { passwordHash: string; password?: string };
    expect(savedUser.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(savedUser.password).toBeUndefined();
    expect(businessFns.create).toHaveBeenCalledWith(
      [expect.objectContaining({ businessName: "Asha Owner's Hostel" })],
      expect.objectContaining({ session: expect.any(Object) }),
    );
  });

  it('rejects duplicate owner email addresses', async () => {
    userFns.exists.mockResolvedValue({ _id: ownerId });
    await expect(service.registerOwner({ name: 'Asha Owner', email: 'asha@example.com', password: 'Owner password 123!' }))
      .rejects.toBeInstanceOf(ConflictException);
    expect(userFns.create).not.toHaveBeenCalled();
  });

  it('creates a session after a correct password and rejects an incorrect password', async () => {
    userFns.findOne.mockReturnValue({ select: () => ({ exec: async () => owner }) });
    const result = await service.login({ email: 'ASHA@example.com', password: 'Owner password 123!' });

    expect(result.owner).toMatchObject({ id: 'owner-id', businessId: 'business-id', role: 'OWNER' });
    expect(result.sessionToken).toHaveLength(43);
    expect(result.csrfToken).toHaveLength(43);
    expect(sessionFns.create).toHaveBeenCalledWith(expect.objectContaining({ userId: ownerId, tokenHash: expect.not.stringContaining(result.sessionToken) }));

    userFns.findOne.mockReturnValue({ select: () => ({ exec: async () => owner }) });
    await expect(service.login({ email: 'asha@example.com', password: 'wrong password 123!' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('re-authenticates the stored session after refresh and destroys it on logout', async () => {
    userFns.findOne.mockReturnValue({ select: () => ({ exec: async () => owner }) });
    const created = await service.login({ email: 'asha@example.com', password: 'Owner password 123!' });
    const storedSession = { _id: { toString: () => 'session-id' }, userId: ownerId, save: jest.fn().mockResolvedValue(undefined) };
    sessionFns.findOne = jest.fn().mockReturnValue({ exec: async () => storedSession });
    userFns.findById.mockReturnValue({ exec: async () => owner });

    await expect(service.authenticate(created.sessionToken)).resolves.toMatchObject({ owner: { id: 'owner-id' }, csrfToken: created.csrfToken });
    expect(storedSession.save).toHaveBeenCalled();
    expect(service.verifyCsrfToken(created.sessionToken, created.csrfToken)).toBe(true);
    expect(service.verifyCsrfToken(created.sessionToken, 'invalid')).toBe(false);

    sessionFns.deleteOne = jest.fn().mockReturnValue({ exec: async () => ({ deletedCount: 1 }) });
    await service.logout(created.sessionToken, created.csrfToken);
    expect(sessionFns.deleteOne).toHaveBeenCalledWith({ _id: storedSession._id });
  });

  it('rejects expired or missing sessions', async () => {
    sessionFns.findOne = jest.fn().mockReturnValue({ exec: async () => null });
    await expect(service.authenticate('expired-session-token')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
