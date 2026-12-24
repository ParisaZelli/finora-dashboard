import type { TransactionStatus } from "../types/transaction.types";

export type TransactionStatusTarget = Exclude<TransactionStatus, "pending">;

const STATUS_TRANSITIONS: Record<TransactionStatus, readonly TransactionStatusTarget[]> = {
  pending: ["completed", "failed"],
  completed: ["reversed"],
  failed: [],
  reversed: [],
};

export function getAllowedStatusTargets(
  status: TransactionStatus,
): readonly TransactionStatusTarget[] {
  return STATUS_TRANSITIONS[status];
}

export function canTransitionStatus(
  current: TransactionStatus,
  target: TransactionStatusTarget,
): boolean {
  return getAllowedStatusTargets(current).includes(target);
}
