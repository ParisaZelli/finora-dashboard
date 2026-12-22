import type { Metadata } from "next";

import { getTranslations } from "next-intl/server";

import { PERMISSIONS } from "@/lib/auth/permissions";
import { apiPermissionError, requirePageUser } from "@/lib/auth/guards";
import { Suspense } from "react";
import { TransactionsView } from "@/features/transactions/components/transactions-view";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllTransactions } from "@/server/repositories/transaction.repository";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.transactions");

  return {
    title: t("title"),
    description: t("description"),
  };
}

async function AuthorizedTransactions() {
  await requirePageUser(PERMISSIONS.TRANSACTION_VIEW);

  const [createAccessError, editAccessError] = await Promise.all([
    apiPermissionError(PERMISSIONS.TRANSACTION_CREATE),

    apiPermissionError(PERMISSIONS.TRANSACTION_EDIT),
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
