import { SetupAdminStatus, SetupAdminStatusGetHeaders } from '@/http/nodegen/interfaces';

import { SetupStatusDomainInterface } from '@/http/nodegen/domainInterfaces/SetupStatusDomainInterface';

import NodegenRequest from '@/http/interfaces/NodegenRequest';
import AdminSetupService from '@/services/AdminSetupService';

/** GET /setup/admin/status has no session (see config.auth.publicPaths): the setup key in the header is the proof. */
class SetupStatusDomain implements SetupStatusDomainInterface {
  public async setupAdminStatusGet(
    headers: SetupAdminStatusGetHeaders,
    req: NodegenRequest,
  ): Promise<SetupAdminStatus> {
    return AdminSetupService.status(headers['x-setup-key']);
  }
}

export default new SetupStatusDomain();
