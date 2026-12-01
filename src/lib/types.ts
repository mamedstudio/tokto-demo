// ============================================================
// TOKTO — Tipos base do motor financeiro-promocional
// ============================================================

export type FeePayer = "CUSTOMER" | "MERCHANT";
export type ProductMode = "LOSS_LEADER" | "LOW_MARGIN";

export type WalletType =
  | "GENERAL_FUND"
  | "PLATFORM_REVENUE"
  | "MERCHANT_WALLET"
  | "INSTITUTIONAL_SPONSORSHIP_WALLET"
  | "PRODUCT_SPONSORSHIP_WALLET"
  | "STRATEGIC_SUBSIDY_WALLET"
  | "RETAIL_MEDIA_WALLET";

export type TransactionType =
  | "SALE_CONFIRMED"
  | "SALE_CANCELLED"
  | "INSTITUTIONAL_SPONSORSHIP"
  | "PRODUCT_SPONSORSHIP"
  | "MERCHANT_CONTRIBUTION"
  | "STRATEGIC_SUBSIDY"
  | "RETAIL_MEDIA"
  | "REFUND"
  | "COUPON_RESERVED"
  | "COUPON_REDEEMED"
  | "COUPON_EXPIRED"
  | "CROSS_SELL_ISSUED";

export type LedgerSide = "DEBIT" | "CREDIT";

export type CouponStatus =
  | "DRAFT"
  | "APPROVED"
  | "FUNDED"
  | "ACTIVE"
  | "PAUSED"
  | "EXPIRED"
  | "EXHAUSTED"
  | "CANCELLED";

export interface Establishment {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
}

export interface Sponsor {
  id: string;
  name: string;
  type: "INDUSTRY" | "DISTRIBUTOR";
}

export interface Wallet {
  id: string;
  type: WalletType;
  owner?: string;
  source?: string;
  target?: string;
  balance: number;
  reserved: number;
  currency: string;
}

export interface LedgerEntry {
  id: string;
  transactionId: string;
  walletId: string;
  side: LedgerSide;
  amount: number;
  sourceType: TransactionType;
  sourceReference?: string;
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  originId: string;
  targetId: string;
  fundingWalletId: string;
  budget: number;
  used: number;
  couponType: "PERCENTUAL" | "FIXED";
  discount: number;
  minCart: number;
  maxDiscount?: number;
  status: CouponStatus;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  type: string;
  message: string;
  amount?: number;
  walletId?: string;
}
