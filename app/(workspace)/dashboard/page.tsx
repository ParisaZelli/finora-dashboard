import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata: Metadata = {
  title: "Overview",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Overview"
        description="Monitor your financial performance and operations."
      />

      <ModulePlaceholder title="Financial Dashboard" />
    </div>
  );
}
