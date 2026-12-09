import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata: Metadata = {
  title: "Financial Reports",
};

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Reports"
        description="Analyze financial data and generate reports."
      />

      <ModulePlaceholder title="Financial Reports" />
    </div>
  );
}
