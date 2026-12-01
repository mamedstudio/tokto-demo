import { CONFIG } from "@/data/config";   // ← era "@/data/seed"
import { cents } from "@/lib/money";
import { FeePayer, ProductMode } from "@/lib/types";

export interface TakeRateResult {
  offeredPrice: number;
  takeRateTotal: number;
  collectiveFund: number;
  platformRevenue: number;
  feePayer: FeePayer;
  mode: ProductMode;
  breakdown: { label: string; value: number; percent: number }[];
}

export function calculateTakeRate(
  offeredPrice: number,
  mode: ProductMode
): TakeRateResult {
  if (offeredPrice <= 0) {
    throw new Error("Preço ofertado deve ser positivo");
  }

  const takeRateTotal = cents(offeredPrice * CONFIG.takeRate);
  const collectiveFund = cents(offeredPrice * CONFIG.collectiveFund);
  const platformRevenue = takeRateTotal - collectiveFund;

  const feePayer: FeePayer = mode === "LOSS_LEADER" ? "CUSTOMER" : "MERCHANT";

  return {
    offeredPrice,
    takeRateTotal,
    collectiveFund,
    platformRevenue,
    feePayer,
    mode,
    breakdown: [
      { label: "Fundo Coletivo", value: collectiveFund, percent: 2 },
      { label: "Receita Tokto", value: platformRevenue, percent: 13 },
    ],
  };
}

export function validateTakeRate(result: TakeRateResult): boolean {
  const sum = cents(result.collectiveFund + result.platformRevenue);
  return sum === result.takeRateTotal;
}
