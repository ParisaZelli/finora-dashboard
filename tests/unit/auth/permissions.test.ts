import { describe, expect, it } from "vitest";

import { ROLES } from "@/features/auth/types/auth.types";

import { hasPermission, PERMISSIONS, ROLE_PERMISSIONS } from "@/lib/auth/permissions";

describe("Permission system", () => {
  it("allows administrators to access every defined permission", () => {
    for (const permission of Object.values(PERMISSIONS)) {
      expect(hasPermission(ROLES.ADMIN, permission)).toBe(true);
    }
  });

  it("allows operators to create transactions", () => {
    expect(hasPermission(ROLES.OPERATOR, PERMISSIONS.TRANSACTION_CREATE)).toBe(true);
  });

  it("allows operators to review reconciliation cases", () => {
    expect(hasPermission(ROLES.OPERATOR, PERMISSIONS.RECONCILIATION_REVIEW)).toBe(true);
  });

  it("prevents operators from approving reconciliation cases", () => {
    expect(hasPermission(ROLES.OPERATOR, PERMISSIONS.RECONCILIATION_APPROVE)).toBe(false);
  });

  it("allows viewers to read transactions", () => {
    expect(hasPermission(ROLES.VIEWER, PERMISSIONS.TRANSACTION_VIEW)).toBe(true);
  });

  it("prevents viewers from creating transactions", () => {
    expect(hasPermission(ROLES.VIEWER, PERMISSIONS.TRANSACTION_CREATE)).toBe(false);
  });

  it("prevents viewers from accessing reconciliation", () => {
    expect(hasPermission(ROLES.VIEWER, PERMISSIONS.RECONCILIATION_VIEW)).toBe(false);
  });

  it("prevents viewers from exporting reports", () => {
    expect(hasPermission(ROLES.VIEWER, PERMISSIONS.REPORT_EXPORT)).toBe(false);
  });

  it("does not contain duplicate permissions", () => {
    for (const permissions of Object.values(ROLE_PERMISSIONS)) {
      expect(new Set(permissions).size).toBe(permissions.length);
    }
  });
});
