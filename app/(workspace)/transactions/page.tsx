import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata: Metadata = {
  title: "Transactions",
};

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Transactions" description="Manage and monitor financial transactions." />

      <ModulePlaceholder title="Transaction Management" />
    </div>
  );
}
