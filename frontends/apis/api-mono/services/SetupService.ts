import HttpService from 'services/src/HttpService';
import { BaseApiService } from './BaseApiService';

import { SetupAdminPostPost } from './interfaces/SetupAdminPostPost';
import { SetupAdminStatus } from './interfaces/SetupAdminStatus';
import { SetupAdminStatusGetHeaders } from './interfaces/SetupAdminStatusGetHeaders';
import { User } from './interfaces/User';

export default class SetupService extends BaseApiService {
  /**
   *  Operation ID: setupAdminPost
   *  Summary: Create a admin, from setup
   *  Description: Grants SUPER_ADMIN to the signed-in user when the key matches the environment's setup key and no administrator
exists yet. Refused with 409 once there is one and 403 for a wrong key, so the key is useless after the claim.

   */
  public static setupAdminPost(body: SetupAdminPostPost): Promise<User> {
    return HttpService.sendRequest({
      method: 'POST',
      path: SetupService.basePath + 'setup/admin',
      body,
    });
  }

  /**
   *  Operation ID: setupAdminStatusGet
   *  Summary: Get status, from admin, from setup
   *  Description: For Molley's Launchpad, which holds the setup key and shows the owner whether the administrator link is still
needed. No session: the caller proves itself with the setup key in the x-setup-key header, so nobody else can
learn whether the environment is still unclaimed. 403 for a wrong key, 404 when the environment has no key.

   */
  public static setupAdminStatusGet(
    headers: SetupAdminStatusGetHeaders
  ): Promise<SetupAdminStatus> {
    return HttpService.sendRequest({
      method: 'GET',
      path: SetupService.basePath + 'setup/admin/status',
      headers,
    });
  }
}
