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
  | "CROSS_SELL_ISSUED"
  | "DEPOSIT_SIMULATED";

export type ProductMode = "LOW_MARGIN" | "LOSS_LEADER";

export type FeePayer = "CUSTOMER" | "MERCHANT";

export interface Wallet {
  id: string;
  type: string;
  balance: number;
  reserved: number;
  currency: string;
  owner?: string;
  source?: string;
  target?: string;
}

export interface LedgerEntry {
  id: string;
  transactionId: string;
  walletId: string;
  side: "CREDIT" | "DEBIT";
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
  status: "ACTIVE" | "PAUSED" | "ENDED";
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  type: string;
  message: string;
  amount?: number;
  walletId?: string;
}
