import { calculateTakeRate } from "./takeRate";
import { createDoubleEntry } from "./ledger";
import { ProductMode } from "@/lib/types";

export interface SaleSimulation {
  txId: string;
  establishmentId: string;
  offeredPrice: number;
  mode: ProductMode;
  takeRateResult: ReturnType<typeof calculateTakeRate>;
  entries: ReturnType<typeof createDoubleEntry>[];
}

/**
 * Simula uma venda completa:
 * 1. Calcula Take Rate
 * 2. Gera partidas dobradas (débito do cliente/lojista → crédito nos cofres)
 * 3. Retorna tudo para o store registrar
 */
export function simulateSale(
  establishmentId: string,
  offeredPrice: number,
  mode: ProductMode,
  merchantWalletId: string
): SaleSimulation {
  const txId = `TX_${Date.now()}`;
  const takeRateResult = calculateTakeRate(offeredPrice, mode);

  // Partida 1: Cliente/Lojista paga → Fundo Coletivo recebe 2%
  const entryFund = createDoubleEntry(
    txId,
    "RECEIVABLES", // quem deve pagar
    "W_GENERAL_FUND", // cofre destino
    takeRateResult.collectiveFund,
    "SALE_CONFIRMED",
    `${establishmentId} - Fundo 2%`
  );

  // Partida 2: Cliente/Lojista paga → Receita Tokto recebe 13%
  const entryRevenue = createDoubleEntry(
    txId,
    "RECEIVABLES",
    "W_TOKTO_REVENUE",
    takeRateResult.platformRevenue,
    "SALE_CONFIRMED",
    `${establishmentId} - Receita 13%`
  );

  // Partida 3: Cliente paga preço total → Lojista recebe o líquido
  const merchantReceives = offeredPrice - takeRateResult.takeRateTotal;
  const entryMerchant = createDoubleEntry(
    txId,
    "RECEIVABLES",
    merchantWalletId,
    merchantReceives,
    "SALE_CONFIRMED",
    `${establishmentId} - Líquido lojista`
  );

  return {
    txId,
    establishmentId,
    offeredPrice,
    mode,
    takeRateResult,
    entries: [entryFund, entryRevenue, entryMerchant],
  };
}
