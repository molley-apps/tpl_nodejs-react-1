import { getModelForClass, modelOptions, prop } from '@typegoose/typegoose';

/**
 * The `adminSetupEvents` collection: one document each time the environment's setup key made an account its
 * administrator (see AdminSetupService). It is the app's own record of who took the role that way and when, kept
 * even if that account is later removed. Never updated or deleted.
 */
@modelOptions({
  schemaOptions: {
    collection: 'adminSetupEvents',
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
})
export class AdminSetupEventClass {
  @prop({ required: true })
  userId!: string;

  /** The account's email at the time, so the record still reads after the user is renamed or removed */
  @prop({ required: true })
  email!: string;

  public createdAt!: Date;
}

export const AdminSetupEventModel = getModelForClass(AdminSetupEventClass);
