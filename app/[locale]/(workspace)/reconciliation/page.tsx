import type { Metadata } from "next";

import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.reconciliation");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default function ReconciliationPage() {
  const t = useTranslations("Pages.reconciliation");

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <ModulePlaceholder title={t("module")} />
    </div>
  );
}
