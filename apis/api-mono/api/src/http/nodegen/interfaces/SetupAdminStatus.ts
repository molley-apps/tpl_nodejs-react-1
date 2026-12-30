export interface SetupAdminStatus {
  /**
   * When the setup key was last used to become administrator; absent when it never was
   */
  claimedAt?: Date;
  /**
   * The email of the account that last used the setup key; absent when it never was
   */
  claimedByEmail?: string;
  /**
   * Whether any user holds SUPER_ADMIN right now. While true the setup key is refused.
   */
  hasAdministrator: boolean;
}
