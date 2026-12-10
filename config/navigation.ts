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

export type NavigationKey =
  "dashboard" | "transactions" | "accounts" | "reconciliation" | "reports" | "settings" | "profile";

export interface NavigationItem {
  titleKey: NavigationKey;
  href: string;
  segment: NavigationKey;
  icon: LucideIcon;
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
      },
      {
        titleKey: "transactions",
        href: "/transactions",
        segment: "transactions",
        icon: ArrowLeftRight,
      },
      {
        titleKey: "accounts",
        href: "/accounts",
        segment: "accounts",
        icon: Wallet,
      },
      {
        titleKey: "reconciliation",
        href: "/reconciliation",
        segment: "reconciliation",
        icon: ClipboardCheck,
      },
      {
        titleKey: "reports",
        href: "/reports",
        segment: "reports",
        icon: ChartNoAxesCombined,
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
      },
      {
        titleKey: "profile",
        href: "/profile",
        segment: "profile",
        icon: UserRound,
      },
    ],
  },
];

export const navigationItems = navigationGroups.flatMap((group) => group.items);
