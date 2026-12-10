import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";

import { TransactionPlayground } from "@/features/transactions/components/transaction-playground";

export const metadata: Metadata = {
  title: "Data Playground",
};

export default function DataPlaygroundPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6 lg:p-10">
      <PageHeader
        title="Finora Data Playground"
        description="Verify API integration, query caching, pagination, and global UI state."
      />

      <TransactionPlayground />
    </main>
  );
}
