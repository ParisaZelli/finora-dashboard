import type { Transaction, TransactionQuery } from "../types/transaction.types";

export function filterAndSortTransactions(
  transactions: readonly Transaction[],
  query: TransactionQuery,
): Transaction[] {
  const search = query.search?.trim().toLowerCase();

  const filtered = transactions.filter((transaction) => {
    if (query.status !== "all" && transaction.status !== query.status) {
      return false;
    }

    if (query.type && query.type !== "all" && transaction.type !== query.type) {
      return false;
    }

    if (query.accountId && transaction.accountId !== query.accountId) {
      return false;
    }

    if (query.categoryId && transaction.categoryId !== query.categoryId) {
      return false;
    }

    const occurredDate = transaction.occurredAt.slice(0, 10);

    if (query.from && occurredDate < query.from) {
      return false;
    }

    if (query.to && occurredDate > query.to) {
      return false;
    }

    if (search) {
      const searchableFields = [
        transaction.id,
        transaction.referenceNumber,
        transaction.description,
      ];

      const matches = searchableFields.some((field) => field.toLowerCase().includes(search));

      if (!matches) {
        return false;
      }
    }

    return true;
  });

  // Default sorting: newest first
  const sortBy = query.sortBy ?? "occurredAt";
  const direction = query.sortOrder === "asc" ? 1 : -1;

  return filtered.sort((a, b) => {
    let comparison: number;

    switch (sortBy) {
      case "amount": {
        const firstAmount = BigInt(a.amount.amountMinor);
        const secondAmount = BigInt(b.amount.amountMinor);

        comparison = firstAmount < secondAmount ? -1 : firstAmount > secondAmount ? 1 : 0;

        break;
      }

      case "referenceNumber":
        comparison = a.referenceNumber.localeCompare(b.referenceNumber);
        break;

      case "occurredAt":
        comparison = Date.parse(a.occurredAt) - Date.parse(b.occurredAt);
        break;
    }

    if (comparison === 0) {
      return a.id.localeCompare(b.id);
    }

    return comparison * direction;
  });
}
