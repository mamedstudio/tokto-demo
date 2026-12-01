import { CONFIG } from "@/data/config";
import { calculateTakeRate } from "@/engine/takeRate";
import { cents } from "@/lib/money";
import { LedgerEntry, ProductMode } from "@/lib/types";

export interface SaleEntry {
  debit: LedgerEntry;
  credit: LedgerEntry;
}

export interface SimulatedSale {
  entries: SaleEntry[];
  takeRateResult: any;
  offeredPrice: number;
}

/**
 * Simula uma venda e retorna os lançamentos contábeis com horário REAL.
 */
export function simulateSale(
  establishmentId: string,
  amount: number,
  mode: ProductMode,
  merchantWalletId: string
): SimulatedSale {
  const now = new Date();
  const txId = `TX_${Date.now()}`;
  const takeRateResult = calculateTakeRate(amount, mode);
  const merchantNet = cents(amount - takeRateResult.takeRateTotal);

  const entries: SaleEntry[] = [];

  // 1. Crédito no cofre do lojista (líquido)
  entries.push({
    debit: {
      id: `LE_D_${Date.now()}_1`,
      transactionId: txId,
      walletId: "RECEIVABLES",
      side: "DEBIT",
      amount: merchantNet,
      sourceType: "SALE_CONFIRMED",
      createdAt: now.toISOString(),
    },
    credit: {
      id: `LE_C_${Date.now()}_1`,
      transactionId: txId,
      walletId: merchantWalletId,
      side: "CREDIT",
      amount: merchantNet,
      sourceType: "SALE_CONFIRMED",
      createdAt: now.toISOString(),
    },
  });

  // 2. Crédito no Fundo Coletivo (2%)
  entries.push({
    debit: {
      id: `LE_D_${Date.now()}_2`,
      transactionId: txId,
      walletId: "RECEIVABLES",
      side: "DEBIT",
      amount: takeRateResult.collectiveFund,
      sourceType: "SALE_CONFIRMED",
      createdAt: now.toISOString(),
    },
    credit: {
      id: `LE_C_${Date.now()}_2`,
      transactionId: txId,
      walletId: "W_GENERAL_FUND",
      side: "CREDIT",
      amount: takeRateResult.collectiveFund,
      sourceType: "SALE_CONFIRMED",
      createdAt: now.toISOString(),
    },
  });

  // 3. Crédito na Receita Tokto (13%)
  entries.push({
    debit: {
      id: `LE_D_${Date.now()}_3`,
      transactionId: txId,
      walletId: "RECEIVABLES",
      side: "DEBIT",
      amount: takeRateResult.platformRevenue,
      sourceType: "SALE_CONFIRMED",
      createdAt: now.toISOString(),
    },
    credit: {
      id: `LE_C_${Date.now()}_3`,
      transactionId: txId,
      walletId: "W_TOKTO_REVENUE",
      side: "CREDIT",
      amount: takeRateResult.platformRevenue,
      sourceType: "SALE_CONFIRMED",
      createdAt: now.toISOString(),
    },
  });

  // 4. Débito na origem externa (cliente pagou)
  entries.push({
    debit: {
      id: `LE_D_${Date.now()}_4`,
      transactionId: txId,
      walletId: "RECEIVABLES",
      side: "DEBIT",
      amount: cents(amount - takeRateResult.takeRateTotal - takeRateResult.collectiveFund - takeRateResult.platformRevenue),
      sourceType: "SALE_CONFIRMED",
      createdAt: now.toISOString(),
    },
    credit: {
      id: `LE_C_${Date.now()}_4`,
      transactionId: txId,
      walletId: "W_EXTERNAL_SOURCE",
      side: "CREDIT",
      amount: cents(amount - takeRateResult.takeRateTotal - takeRateResult.collectiveFund - takeRateResult.platformRevenue),
      sourceType: "SALE_CONFIRMED",
      createdAt: now.toISOString(),
    },
  });

  return {
    entries,
    takeRateResult,
    offeredPrice: amount,
  };
}
