import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/shared/page-header";

import { TransactionPlayground } from "@/features/transactions/components/transaction-playground";

import { requirePageUser } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Data Playground",
};

async function ProtectedPlayground() {
  await requirePageUser(PERMISSIONS.TRANSACTION_VIEW);

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6 lg:p-10">
      <PageHeader
        title="Finora Data Playground"
        description="Verify protected API integration and state management."
      />

      <TransactionPlayground />
    </main>
  );
}

export default function DataPlaygroundPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto mt-10 h-80 w-full max-w-6xl" />}>
      <ProtectedPlayground />
    </Suspense>
  );
}
