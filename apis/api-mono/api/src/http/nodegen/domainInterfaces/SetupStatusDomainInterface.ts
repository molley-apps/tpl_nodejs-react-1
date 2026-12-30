import {
  SetupAdminStatus,
  SetupAdminStatusGetHeaders,
} from '@/http/nodegen/interfaces';

import NodegenRequest from '@/http/interfaces/NodegenRequest';

export interface SetupStatusDomainInterface {
  /**
   * Operation ID: setupAdminStatusGet
   * Summary: Get status, from admin, from setup
   * Description: For Molley's Launchpad, which holds the setup key and shows the owner whether the administrator link is still
needed. No session: the caller proves itself with the setup key in the x-setup-key header, so nobody else can
learn whether the environment is still unclaimed. 403 for a wrong key, 404 when the environment has no key.
   * Permission string: apiSetupAdminStatusRead
  **/
  setupAdminStatusGet(
    headers: SetupAdminStatusGetHeaders,
    req: any
  ): Promise<SetupAdminStatus>;
}
