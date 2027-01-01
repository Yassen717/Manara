import { Transaction } from '../common/types';

// Shared per-citizen transaction log; modules append entries so
// /wallet/transactions reflects that citizen's money movement.
// Replace with a real ledger persistence later.

const transactions: { nin: string; transaction: Transaction }[] = [];
const seededForNin = new Set<string>();

export const TransactionsStore = {
  all(nin: string): Transaction[] {
    return transactions
      .filter((entry) => entry.nin === nin)
      .map((entry) => entry.transaction)
      .sort((a, b) => b.at.localeCompare(a.at));
  },
  add(nin: string, tx: Transaction): Transaction {
    transactions.push({ nin, transaction: tx });
    return tx;
  },
  seed(nin: string, list: Transaction[]) {
    if (seededForNin.has(nin)) return;
    transactions.push(...list.map((transaction) => ({ nin, transaction })));
    seededForNin.add(nin);
  },
};
