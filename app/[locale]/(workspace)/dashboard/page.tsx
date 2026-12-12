import type { Metadata } from "next";

import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { requirePageUser } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.dashboard");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function DashboardPage() {
  await requirePageUser(PERMISSIONS.DASHBOARD_VIEW);

  const t = await getTranslations("Pages.dashboard");

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <ModulePlaceholder title={t("module")} />
    </div>
  );
}
