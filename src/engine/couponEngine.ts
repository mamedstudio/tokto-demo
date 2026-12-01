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

export interface CouponRedemption {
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
 * Resgata um cupom na loja alvo.
 * Cria PARTIDAS DOBRADAS: débito em "Cupons a Pagar" + crédito na loja alvo.
 * É AQUI que o dinheiro efetivamente vai da Padaria (via Fundo) para a Farmácia!
 */
export function redeemCoupon(coupon: Coupon): CouponRedemption {
  const now = new Date();
  const txId = `TX_REDEEM_${coupon.id}`;

  const redeemedCoupon = { ...coupon, status: "REDEEMED" as const };

  // Débito: Quita a obrigação (Cupons a Pagar)
  const debitEntry: LedgerEntry = {
    id: `LE_D_${Date.now()}`,
    transactionId: txId,
    walletId: "W_COUPONS_PAYABLE",
    side: "DEBIT",
    amount: coupon.reservedAmount,
    sourceType: "COUPON_REDEEMED",
    sourceReference: coupon.id,
    createdAt: now.toISOString(),
  };

  // Crédito: Paga a loja alvo (Farmácia)
  const creditEntry: LedgerEntry = {
    id: `LE_C_${Date.now()}`,
    transactionId: txId,
    walletId: coupon.targetEstablishment,
    side: "CREDIT",
    amount: coupon.reservedAmount,
    sourceType: "COUPON_REDEEMED",
    sourceReference: coupon.id,
    createdAt: now.toISOString(),
  };

  return { coupon: redeemedCoupon, debitEntry, creditEntry };
}

export function canIssueCoupon(
  campaign: Campaign,
  availableBalance: number
): boolean {
  return availableBalance > 0;
}
