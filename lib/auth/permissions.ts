import { ROLES, type Role } from "@/features/auth/types/auth.types";

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard:view",

  TRANSACTION_VIEW: "transaction:view",
  TRANSACTION_CREATE: "transaction:create",
  TRANSACTION_EDIT: "transaction:edit",
  TRANSACTION_CHANGE_STATUS: "transaction:change-status",
  TRANSACTION_EXPORT: "transaction:export",
  TRANSACTION_IMPORT: "transaction:import",

  ACCOUNT_VIEW: "account:view",

  RECONCILIATION_VIEW: "reconciliation:view",
  RECONCILIATION_REVIEW: "reconciliation:review",
  RECONCILIATION_APPROVE: "reconciliation:approve",

  REPORT_VIEW: "report:view",
  REPORT_EXPORT: "report:export",

  USER_MANAGE: "user:manage",

  SETTINGS_VIEW: "settings:view",
  PROFILE_VIEW: "profile:view",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const viewerPermissions: readonly Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.TRANSACTION_VIEW,
  PERMISSIONS.ACCOUNT_VIEW,
  PERMISSIONS.REPORT_VIEW,
  PERMISSIONS.SETTINGS_VIEW,
  PERMISSIONS.PROFILE_VIEW,
];

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [ROLES.ADMIN]: Object.values(PERMISSIONS),

  [ROLES.OPERATOR]: [
    ...viewerPermissions,

    PERMISSIONS.TRANSACTION_CREATE,
    PERMISSIONS.TRANSACTION_EDIT,
    PERMISSIONS.TRANSACTION_EXPORT,

    PERMISSIONS.RECONCILIATION_VIEW,
    PERMISSIONS.RECONCILIATION_REVIEW,
  ],

  [ROLES.VIEWER]: viewerPermissions,
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
