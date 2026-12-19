import type { Metadata } from "next";
import { Suspense } from "react";

import { QueryClient, dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getTranslations } from "next-intl/server";

import { requirePageUser } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { getDashboardData } from "@/server/repositories/dashboard.repository";

import {
  dashboardKeys,
  DASHBOARD_STALE_TIME,
} from "@/features/dashboard/constants/dashboard.constants";

import { parseDashboardQuery } from "@/features/dashboard/utils/dashboard-query-params";

import { DashboardContent } from "@/features/dashboard/components/dashboard-content";

import { DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";

interface DashboardPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.dashboard");

  return {
    title: t("title"),
    description: t("description"),
  };
}

async function DashboardPageContent({ searchParams }: DashboardPageProps) {
  await requirePageUser(PERMISSIONS.DASHBOARD_VIEW);

  const params = await searchParams;

  const query = parseDashboardQuery(params.range);

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DASHBOARD_STALE_TIME,
        retry: false,
      },
    },
  });

  await queryClient.fetchQuery({
    queryKey: dashboardKeys.overview(query.range),

    queryFn: () => getDashboardData(query),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardContent query={query} />
    </HydrationBoundary>
  );
}

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardPageContent searchParams={searchParams} />
    </Suspense>
  );
}
