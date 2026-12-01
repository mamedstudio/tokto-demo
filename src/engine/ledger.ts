import { LedgerEntry, TransactionType } from "@/lib/types";
import { cents } from "@/lib/money";

export interface DoubleEntry {
  debit: LedgerEntry;
  credit: LedgerEntry;
}

/**
 * Cria um par de lançamentos de partidas dobradas.
 * Toda movimentação financeira no Tokto gera DEBIT + CREDIT.
 */
export function createDoubleEntry(
  txId: string,
  debitWalletId: string,
  creditWalletId: string,
  amount: number,
  sourceType: TransactionType,
  reference?: string
): DoubleEntry {
  const now = new Date().toISOString();
  const safeAmount = cents(amount);

  return {
    debit: {
      id: `LE_D_${Date.now()}`,
      transactionId: txId,
      walletId: debitWalletId,
      side: "DEBIT",
      amount: safeAmount,
      sourceType,
      sourceReference: reference,
      createdAt: now,
    },
    credit: {
      id: `LE_C_${Date.now()}`,
      transactionId: txId,
      walletId: creditWalletId,
      side: "CREDIT",
      amount: safeAmount,
      sourceType,
      sourceReference: reference,
      createdAt: now,
    },
  };
}

/**
 * Valida se o ledger está balanceado (soma débitos = soma créditos).
 */
export function validateLedgerBalance(entries: LedgerEntry[]): {
  balanced: boolean;
  totalDebit: number;
  totalCredit: number;
  difference: number;
} {
  const totalDebit = entries
    .filter((e) => e.side === "DEBIT")
    .reduce((sum, e) => sum + e.amount, 0);
  const totalCredit = entries
    .filter((e) => e.side === "CREDIT")
    .reduce((sum, e) => sum + e.amount, 0);
  const difference = cents(totalDebit - totalCredit);

  return {
    balanced: Math.abs(difference) < 0.01,
    totalDebit: cents(totalDebit),
    totalCredit: cents(totalCredit),
    difference,
  };
}

/**
 * Reconstrói o saldo de uma carteira a partir do ledger.
 * Usado para validar que os cofres batem com o histórico.
 */
export function reconstructWalletBalance(
  walletId: string,
  entries: LedgerEntry[]
): number {
  return cents(
    entries
      .filter((e) => e.walletId === walletId)
      .reduce((sum, e) => {
        return e.side === "CREDIT" ? sum + e.amount : sum - e.amount;
      }, 0)
  );
}
