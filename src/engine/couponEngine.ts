import { Campaign, LedgerEntry } from "@/lib/types";
import { cents } from "@/lib/money";
import { nowISO } from "@/lib/time";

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

export function issueCoupon(
  campaign: Campaign,
  originEstablishmentId: string,
  saleAmount: number
): CouponIssuance {
  const couponId = `CPN_${Date.now()}`;
  const ts = nowISO();
  const validUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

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
    createdAt: ts,
  };

  const base = Date.now();
  const txId = `TX_CPN_${couponId}`;

  const debitEntry: LedgerEntry = {
    id: `LE_D_${base}`,
    transactionId: txId,
    walletId: campaign.fundingWalletId,
    side: "DEBIT",
    amount: reservedAmount,
    sourceType: "COUPON_RESERVED",
    sourceReference: couponId,
    createdAt: ts,
  };

  const creditEntry: LedgerEntry = {
    id: `LE_C_${base}`,
    transactionId: txId,
    walletId: "W_COUPONS_PAYABLE",
    side: "CREDIT",
    amount: reservedAmount,
    sourceType: "COUPON_RESERVED",
    sourceReference: couponId,
    createdAt: ts,
  };

  return { coupon, debitEntry, creditEntry };
}

export function redeemCoupon(coupon: Coupon): CouponRedemption {
  const ts = nowISO();
  const txId = `TX_REDEEM_${coupon.id}`;
  const base = Date.now();

  const redeemedCoupon = { ...coupon, status: "REDEEMED" as const };

  const debitEntry: LedgerEntry = {
    id: `LE_D_${base}`,
    transactionId: txId,
    walletId: "W_COUPONS_PAYABLE",
    side: "DEBIT",
    amount: coupon.reservedAmount,
    sourceType: "COUPON_REDEEMED",
    sourceReference: coupon.id,
    createdAt: ts,
  };

  const creditEntry: LedgerEntry = {
    id: `LE_C_${base}`,
    transactionId: txId,
    walletId: coupon.targetEstablishment,
    side: "CREDIT",
    amount: coupon.reservedAmount,
    sourceType: "COUPON_REDEEMED",
    sourceReference: coupon.id,
    createdAt: ts,
  };

  return { coupon: redeemedCoupon, debitEntry, creditEntry };
}

export function canIssueCoupon(campaign: Campaign, availableBalance: number): boolean {
  return availableBalance > 0;
}
