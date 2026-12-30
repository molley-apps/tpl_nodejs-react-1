import { AdminSetupEventClass, AdminSetupEventModel } from '@/database/models/AdminSetupEventModel';
import { BaseRepository } from '@/database/BaseRepository';

/** The adminSetupEvents collection, see AdminSetupEventModel. */
class AdminSetupEventRepository extends BaseRepository<AdminSetupEventClass> {
  constructor() {
    super(AdminSetupEventModel);
  }

  record(event: { userId: string; email: string }) {
    return this.model.create(event);
  }

  /** The most recent use of the setup key, or null when it never was used. */
  latest() {
    return this.model.findOne().sort({ createdAt: -1 }).lean();
  }
}

export default new AdminSetupEventRepository();
