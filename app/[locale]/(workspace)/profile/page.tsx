import type { Metadata } from "next";

import { getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";
import { requirePageUser } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/auth/permissions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.profile");

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function ProfilePage() {
  await requirePageUser(PERMISSIONS.PROFILE_VIEW);
  const t = await getTranslations("Pages.profile");

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <ModulePlaceholder title={t("module")} />
    </div>
  );
}
