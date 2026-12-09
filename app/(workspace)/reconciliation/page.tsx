import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata: Metadata = {
  title: "Reconciliation",
};

export default function ReconciliationPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reconciliation"
        description="Review and resolve financial discrepancies."
      />

      <ModulePlaceholder title="Reconciliation" />
    </div>
  );
}
