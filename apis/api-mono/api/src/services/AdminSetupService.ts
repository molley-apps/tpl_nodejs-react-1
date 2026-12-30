import { timingSafeEqual } from 'crypto';
import config from '@/config';
import AdminSetupEventRepository from '@/database/AdminSetupEventRepository';
import UserRepository from '@/database/UserRepository';
import { UserClass } from '@/database/models/UserModel';
import { SetupAdminStatus } from '@/http/nodegen/interfaces';
import { ConflictException, ForbiddenException, NotFoundException } from '@/http/nodegen/errors';
import { SYSTEM_SUPER_ADMIN } from '@/constants/ROLES';

/**
 * The first administrator of an environment. Nobody can reach the admin app until one user holds SUPER_ADMIN, and the
 * owner has no database access, so the deploy generates a one-time setup key (ADMIN_SETUP_KEY) that Molley hands to
 * them. Whoever is signed in and presents it becomes the administrator. The key is dead the moment an administrator
 * exists, so it cannot be reused, and a wrong key never reveals whether a claim is still possible. It works again only
 * if the environment is ever left without an administrator, which makes it the owner's way back in.
 *
 * Every claim is recorded in the adminSetupEvents collection. Molley, which holds the key, reads `status` to show
 * the owner whether the link is still needed.
 */
class AdminSetupService {
  async claim(input: { userId: string; key: string }): Promise<UserClass> {
    this.assertKey(input.key);
    if (await UserRepository.existsWithRole(SYSTEM_SUPER_ADMIN)) {
      throw new ConflictException('This environment already has an administrator; ask them to grant you a system role');
    }
    const user = await UserRepository.update({ _id: input.userId, updates: { roles: [SYSTEM_SUPER_ADMIN] } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await AdminSetupEventRepository.record({ userId: user._id, email: user.email });
    console.log(`AdminSetupService: ${user.email} claimed the administrator role with the setup key`);
    return user;
  }

  /** Whether an administrator exists, and the last recorded use of the key. Only for a caller presenting the key. */
  async status(key: string): Promise<SetupAdminStatus> {
    this.assertKey(key);
    const [hasAdministrator, last] = await Promise.all([
      UserRepository.existsWithRole(SYSTEM_SUPER_ADMIN),
      AdminSetupEventRepository.latest(),
    ]);
    return { hasAdministrator, claimedAt: last?.createdAt, claimedByEmail: last?.email };
  }

  private assertKey(presented: string): void {
    const expected = config.auth.adminSetupKey;
    if (!expected) {
      throw new NotFoundException('Administrator setup is not available in this environment');
    }
    if (!this.matches(presented, expected)) {
      throw new ForbiddenException('That setup key is not valid for this environment');
    }
  }

  private matches(presented: string, expected: string): boolean {
    // A header can be missing altogether: that is a wrong key, not a crash.
    const a = Buffer.from(String(presented ?? '').trim());
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  }
}

export default new AdminSetupService();
