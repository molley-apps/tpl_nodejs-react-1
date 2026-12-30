const mockUsers = { existsWithRole: jest.fn(), update: jest.fn() };
jest.mock('@/database/UserRepository', () => ({ __esModule: true, default: mockUsers }));
const mockEvents = { record: jest.fn(), latest: jest.fn() };
jest.mock('@/database/AdminSetupEventRepository', () => ({ __esModule: true, default: mockEvents }));

import config from '@/config';
import AdminSetupService from '@/services/AdminSetupService';
import { ConflictException, ForbiddenException, NotFoundException } from '@/http/nodegen/errors';

const KEY = 'k3y-that-is-long-enough-to-be-a-setup-key';

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  config.auth.adminSetupKey = KEY;
  mockUsers.existsWithRole.mockResolvedValue(false);
  mockUsers.update.mockResolvedValue({ _id: 'u1', email: 'ada@acme.com', roles: ['SUPER_ADMIN'] });
  mockEvents.latest.mockResolvedValue(null);
});

describe('AdminSetupService.claim', () => {
  it('makes the signed-in user SUPER_ADMIN when the key matches and nobody holds the role yet', async () => {
    const user = await AdminSetupService.claim({ userId: 'u1', key: ` ${KEY} ` });
    expect(mockUsers.update).toHaveBeenCalledWith({ _id: 'u1', updates: { roles: ['SUPER_ADMIN'] } });
    expect(user.roles).toEqual(['SUPER_ADMIN']);
    expect(mockEvents.record).toHaveBeenCalledWith({ userId: 'u1', email: 'ada@acme.com' });
  });

  it('refuses a wrong key before looking at the users, and a claim once an administrator exists', async () => {
    await expect(AdminSetupService.claim({ userId: 'u1', key: 'nope' })).rejects.toBeInstanceOf(ForbiddenException);
    expect(mockUsers.existsWithRole).not.toHaveBeenCalled();

    mockUsers.existsWithRole.mockResolvedValue(true);
    await expect(AdminSetupService.claim({ userId: 'u1', key: KEY })).rejects.toBeInstanceOf(ConflictException);
    expect(mockUsers.update).not.toHaveBeenCalled();
    expect(mockEvents.record).not.toHaveBeenCalled();
  });

  it('is unavailable when the environment has no setup key', async () => {
    config.auth.adminSetupKey = '';
    await expect(AdminSetupService.claim({ userId: 'u1', key: KEY })).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('AdminSetupService.status', () => {
  it('tells the holder of the key that the environment is unclaimed', async () => {
    expect(await AdminSetupService.status(KEY)).toEqual({ hasAdministrator: false, claimedAt: undefined, claimedByEmail: undefined });
  });

  it('reports the administrator and the last recorded claim', async () => {
    const claimedAt = new Date('2026-12-28T08:02:00Z');
    mockUsers.existsWithRole.mockResolvedValue(true);
    mockEvents.latest.mockResolvedValue({ userId: 'u1', email: 'ada@acme.com', createdAt: claimedAt });

    expect(await AdminSetupService.status(KEY)).toEqual({ hasAdministrator: true, claimedAt, claimedByEmail: 'ada@acme.com' });
  });

  it('says the role is free again, with the old claim, once nobody holds it (the way back in)', async () => {
    mockEvents.latest.mockResolvedValue({ userId: 'u1', email: 'ada@acme.com', createdAt: new Date() });

    expect(await AdminSetupService.status(KEY)).toMatchObject({ hasAdministrator: false, claimedByEmail: 'ada@acme.com' });
  });

  it('tells nothing to a caller without the right key, or when the environment has none', async () => {
    await expect(AdminSetupService.status('nope')).rejects.toBeInstanceOf(ForbiddenException);
    expect(mockUsers.existsWithRole).not.toHaveBeenCalled();
    expect(mockEvents.latest).not.toHaveBeenCalled();

    config.auth.adminSetupKey = '';
    await expect(AdminSetupService.status(KEY)).rejects.toBeInstanceOf(NotFoundException);
  });
});
