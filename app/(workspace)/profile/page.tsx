import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="View and manage your personal information." />

      <ModulePlaceholder title="Profile" />
    </div>
  );
}
