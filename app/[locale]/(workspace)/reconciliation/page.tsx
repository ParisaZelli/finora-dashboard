import type { Metadata } from "next";

import { getTranslations } from "next-intl/server";

import { requirePageUser } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { PageHeader } from "@/components/shared/page-header";

import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.reconciliation");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function ReconciliationPage() {
  await requirePageUser(PERMISSIONS.RECONCILIATION_VIEW);

  const t = await getTranslations("Pages.reconciliation");

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <ModulePlaceholder title={t("module")} />
    </div>
  );
}
