import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ClipboardCheck,
  ChartNoAxesCombined,
  Settings,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { PERMISSIONS, type Permission } from "@/lib/auth/permissions";

export type NavigationKey =
  "dashboard" | "transactions" | "accounts" | "reconciliation" | "reports" | "settings" | "profile";

export interface NavigationItem {
  titleKey: NavigationKey;
  href: string;
  segment: NavigationKey;
  icon: LucideIcon;
  permission: Permission;
}

export interface NavigationGroup {
  titleKey: "workspace" | "preferences";
  items: NavigationItem[];
}

export const navigationGroups: NavigationGroup[] = [
  {
    titleKey: "workspace",
    items: [
      {
        titleKey: "dashboard",
        href: "/dashboard",
        segment: "dashboard",
        icon: LayoutDashboard,
        permission: PERMISSIONS.DASHBOARD_VIEW,
      },
      {
        titleKey: "transactions",
        href: "/transactions",
        segment: "transactions",
        icon: ArrowLeftRight,
        permission: PERMISSIONS.TRANSACTION_VIEW,
      },
      {
        titleKey: "accounts",
        href: "/accounts",
        segment: "accounts",
        icon: Wallet,
        permission: PERMISSIONS.ACCOUNT_VIEW,
      },
      {
        titleKey: "reconciliation",
        href: "/reconciliation",
        segment: "reconciliation",
        icon: ClipboardCheck,
        permission: PERMISSIONS.RECONCILIATION_VIEW,
      },
      {
        titleKey: "reports",
        href: "/reports",
        segment: "reports",
        icon: ChartNoAxesCombined,
        permission: PERMISSIONS.REPORT_VIEW,
      },
    ],
  },
  {
    titleKey: "preferences",
    items: [
      {
        titleKey: "settings",
        href: "/settings",
        segment: "settings",
        icon: Settings,
        permission: PERMISSIONS.SETTINGS_VIEW,
      },
      {
        titleKey: "profile",
        href: "/profile",
        segment: "profile",
        icon: UserRound,
        permission: PERMISSIONS.PROFILE_VIEW,
      },
    ],
  },
];

export const navigationItems = navigationGroups.flatMap((group) => group.items);
