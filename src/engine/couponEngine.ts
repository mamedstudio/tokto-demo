import { Campaign, LedgerEntry } from "@/lib/types";
import { cents } from "@/lib/money";

export interface Coupon {
  id: string;
  campaignId: string;
  originEstablishment: string;
  targetEstablishment: string;
  discountType: "PERCENTUAL" | "FIXED";
  discountValue: number;
  minCart: number;
  maxDiscount?: number;
  validUntil: string;
  fundingWalletId: string;
  reservedAmount: number;
  status: "ACTIVE" | "REDEEMED" | "EXPIRED";
  createdAt: string;
}

export interface CouponIssuance {
  coupon: Coupon;
  debitEntry: LedgerEntry;
  creditEntry: LedgerEntry;
}

/**
 * Emite um cupom cruzado baseado na campanha elegível.
 * Cria PARTIDAS DOBRADAS: débito no cofre financiador + crédito em "Cupons a Pagar".
 */
export function issueCoupon(
  campaign: Campaign,
  originEstablishmentId: string,
  saleAmount: number
): CouponIssuance {
  const couponId = `CPN_${Date.now()}`;
  const now = new Date();
  const validUntil = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

  // Calcula o desconto máximo possível (para reserva)
  let maxDiscount: number;
  if (campaign.couponType === "PERCENTUAL") {
    const discount = saleAmount * campaign.discount;
    maxDiscount = campaign.maxDiscount ? Math.min(discount, campaign.maxDiscount) : discount;
  } else {
    maxDiscount = campaign.discount;
  }

  const reservedAmount = cents(maxDiscount);

  const coupon: Coupon = {
    id: couponId,
    campaignId: campaign.id,
    originEstablishment: originEstablishmentId,
    targetEstablishment: campaign.targetId,
    discountType: campaign.couponType,
    discountValue: campaign.discount,
    minCart: campaign.minCart,
    maxDiscount: campaign.maxDiscount,
    validUntil,
    fundingWalletId: campaign.fundingWalletId,
    reservedAmount,
    status: "ACTIVE",
    createdAt: now.toISOString(),
  };

  // PARTIDA DOBRADA:
  // Débito: Cofre Financiador (reserva o valor)
  const debitEntry: LedgerEntry = {
    id: `LE_D_${Date.now()}`,
    transactionId: `TX_CPN_${couponId}`,
    walletId: campaign.fundingWalletId,
    side: "DEBIT",
    amount: reservedAmount,
    sourceType: "COUPON_RESERVED",
    sourceReference: couponId,
    createdAt: now.toISOString(),
  };

  // Crédito: Conta de "Cupons a Pagar" (obrigação da plataforma)
  const creditEntry: LedgerEntry = {
    id: `LE_C_${Date.now()}`,
    transactionId: `TX_CPN_${couponId}`,
    walletId: "W_COUPONS_PAYABLE",
    side: "CREDIT",
    amount: reservedAmount,
    sourceType: "COUPON_RESERVED",
    sourceReference: couponId,
    createdAt: now.toISOString(),
  };

  return { coupon, debitEntry, creditEntry };
}

/**
 * Valida se um cupom pode ser emitido (saldo disponível no cofre financiador).
 */
export function canIssueCoupon(
  campaign: Campaign,
  availableBalance: number
): boolean {
  return availableBalance > 0;
}
