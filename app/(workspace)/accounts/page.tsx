import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const metadata: Metadata = {
  title: "Accounts",
};

export default function AccountsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Accounts" description="Manage financial accounts and balances." />

      <ModulePlaceholder title="Accounts" />
    </div>
  );
}
