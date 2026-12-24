import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { TransactionsView } from "@/features/transactions/components/transactions-view";

import { apiPermissionError, requirePageUser } from "@/lib/auth/guards";
import { PERMISSIONS } from "@/lib/auth/permissions";

import { getAllTransactions } from "@/server/repositories/transaction.repository";

async function AuthorizedTransactions() {
  await requirePageUser(PERMISSIONS.TRANSACTION_VIEW);

  const [createAccessError, editAccessError, exportAccessError, importAccessError] =
    await Promise.all([
      apiPermissionError(PERMISSIONS.TRANSACTION_CREATE),
      apiPermissionError(PERMISSIONS.TRANSACTION_EDIT),
      apiPermissionError(PERMISSIONS.TRANSACTION_EXPORT),
      apiPermissionError(PERMISSIONS.TRANSACTION_IMPORT),
    ]);

  const transactions = getAllTransactions();

  const filterOptions = {
    accountIds: Array.from(new Set(transactions.map((item) => item.accountId))).sort(),

    categoryIds: Array.from(new Set(transactions.map((item) => item.categoryId))).sort(),
  };

  return (
    <TransactionsView
      filterOptions={filterOptions}
      canCreate={!createAccessError}
      canEdit={!editAccessError}
      canExport={!exportAccessError}
      canImport={!importAccessError}
    />
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AuthorizedTransactions />
    </Suspense>
  );
}
