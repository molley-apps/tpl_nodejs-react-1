import express from 'express';

import permissionMiddleware from '../middleware/permissionMiddleware';

import setupStatusValidators from '../validators/setupStatusValidators';
import SetupStatusDomain from '../../../domains/SetupStatusDomain';
import setupStatusTransformOutputs from '../transformOutputs/setupStatusTransformOutput';
import GenerateItExpressResponse from '@/http/nodegen/interfaces/GenerateItExpressResponse';

export default function () {
  const router = express.Router();

  /**
       * Operation ID: setupAdminStatusGet
       * Summary: Get status, from admin, from setup
       * Description: For Molley's Launchpad, which holds the setup key and shows the owner whether the administrator link is still
needed. No session: the caller proves itself with the setup key in the x-setup-key header, so nobody else can
learn whether the environment is still unclaimed. 403 for a wrong key, 404 when the environment has no key.
       */

  router.get(
    '/admin/status' /* x-raw-body on path not found: Format the body */,
    express.json({
      limit: '50mb',
    }) /* x-permission on path found: Check permission of the incoming user */,
    permissionMiddleware('apiSetupAdminStatusRead'),
    async (req: any, res: GenerateItExpressResponse) => {
      res.inferResponseType(
        await SetupStatusDomain.setupAdminStatusGet(req.headers, req),
        200,
        'application/json',
        setupStatusTransformOutputs.setupAdminStatusGet
      );
    }
  );

  return router;
}
