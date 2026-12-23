import { Suspense } from "react";

import { notFound } from "next/navigation";

import { Skeleton } from "@/components/ui/skeleton";

import { TransactionDetailsView } from "@/features/transactions/components/transaction-details-view";

import { apiPermissionError, requirePageUser } from "@/lib/auth/guards";

import { PERMISSIONS } from "@/lib/auth/permissions";

import {
  getAllTransactions,
  getTransactionDetails,
} from "@/server/repositories/transaction.repository";

interface PageProps {
  params: Promise<{
    locale: string;
    id: string;
  }>;
}

async function AuthorizedTransactionDetails({ params }: PageProps) {
  await requirePageUser(PERMISSIONS.TRANSACTION_VIEW);

  const { id } = await params;

  const details = getTransactionDetails(id);

  if (!details) {
    notFound();
  }

  const [editError, statusError] = await Promise.all([
    apiPermissionError(PERMISSIONS.TRANSACTION_EDIT),

    apiPermissionError(PERMISSIONS.TRANSACTION_CHANGE_STATUS),
  ]);

  const transactions = getAllTransactions();

  const filterOptions = {
    accountIds: Array.from(new Set(transactions.map((item) => item.accountId))).sort(),

    categoryIds: Array.from(new Set(transactions.map((item) => item.categoryId))).sort(),
  };

  return (
    <TransactionDetailsView
      initialData={details}
      canEdit={!editError}
      canChangeStatus={!statusError}
      filterOptions={filterOptions}
    />
  );
}

export default function TransactionDetailsPage({ params }: PageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AuthorizedTransactionDetails params={params} />
    </Suspense>
  );
}
