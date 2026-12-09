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

export interface NavigationItem {
  title: string;
  href: string;
  segment: string;
  icon: LucideIcon;
}

export interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}

export const navigationGroups: NavigationGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        title: "Overview",
        href: "/dashboard",
        segment: "dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Transactions",
        href: "/transactions",
        segment: "transactions",
        icon: ArrowLeftRight,
      },
      {
        title: "Accounts",
        href: "/accounts",
        segment: "accounts",
        icon: Wallet,
      },
      {
        title: "Reconciliation",
        href: "/reconciliation",
        segment: "reconciliation",
        icon: ClipboardCheck,
      },
      {
        title: "Reports",
        href: "/reports",
        segment: "reports",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: "Preferences",
    items: [
      {
        title: "Settings",
        href: "/settings",
        segment: "settings",
        icon: Settings,
      },
      {
        title: "Profile",
        href: "/profile",
        segment: "profile",
        icon: UserRound,
      },
    ],
  },
];

export const navigationItems = navigationGroups.flatMap((group) => group.items);
