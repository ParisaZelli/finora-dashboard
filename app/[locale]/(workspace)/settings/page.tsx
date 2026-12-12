import type { Metadata } from "next";

import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { requirePageUser } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.settings");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function SettingsPage() {
  await requirePageUser(PERMISSIONS.SETTINGS_VIEW);

  const t = await getTranslations("Pages.settings");

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <ModulePlaceholder title={t("module")} />
    </div>
  );
}
