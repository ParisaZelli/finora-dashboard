import type { Metadata } from "next";

import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.accounts");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default function AccountsPage() {
  const t = useTranslations("Pages.accounts");

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <ModulePlaceholder title={t("module")} />
    </div>
  );
}
