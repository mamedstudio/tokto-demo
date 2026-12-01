import { calculateTakeRate } from "@/engine/takeRate";
import { cents } from "@/lib/money";
import { LedgerEntry, ProductMode } from "@/lib/types";
import { nowISO } from "@/lib/time";

export interface SimulatedSale {
  entries: LedgerEntry[];
  takeRateResult: ReturnType<typeof calculateTakeRate>;
  offeredPrice: number;
  transactionId: string;
}

/**
 * Simula uma venda ao vivo, gerando 4 lançamentos de partidas dobradas:
 * 3 créditos (lojista, fundo, receita) + 1 débito (origem externa).
 * Usa horário LOCAL real (Brasília), não UTC.
 */
export function simulateSale(
  establishmentId: string,
  amount: number,
  mode: ProductMode,
  merchantWalletId: string
): SimulatedSale {
  const r = calculateTakeRate(amount, mode);
  const merchantNet = cents(amount - r.takeRateTotal);
  const ts = nowISO();
  const txId = `TX_LIVE_${Date.now()}`;
  const base = Date.now();

  const entries: LedgerEntry[] = [
    {
      id: `LE_C_${base}_1`,
      transactionId: txId,
      walletId: merchantWalletId,
      side: "CREDIT",
      amount: merchantNet,
      sourceType: "SALE_CONFIRMED",
      createdAt: ts,
    },
    {
      id: `LE_C_${base}_2`,
      transactionId: txId,
      walletId: "W_GENERAL_FUND",
      side: "CREDIT",
      amount: r.collectiveFund,
      sourceType: "SALE_CONFIRMED",
      createdAt: ts,
    },
    {
      id: `LE_C_${base}_3`,
      transactionId: txId,
      walletId: "W_TOKTO_REVENUE",
      side: "CREDIT",
      amount: r.platformRevenue,
      sourceType: "SALE_CONFIRMED",
      createdAt: ts,
    },
    {
      id: `LE_D_${base}_4`,
      transactionId: txId,
      walletId: "W_EXTERNAL_SOURCE",
      side: "DEBIT",
      amount: cents(amount),
      sourceType: "SALE_CONFIRMED",
      createdAt: ts,
    },
  ];

  return { entries, takeRateResult: r, offeredPrice: amount, transactionId: txId };
}
