import { create } from "zustand";
import { Wallet, LedgerEntry, Campaign, AuditEvent } from "@/lib/types";
import { buildSeed } from "@/data/seed";
import { simulateSale } from "@/engine/simulator";
import { issueCoupon, redeemCoupon, Coupon } from "@/engine/couponEngine";
import { findCrossSellCampaign } from "@/engine/crossSell";
import { brl } from "@/lib/money";

const seed = buildSeed();

function establishmentToWallet(estId: string): string {
  return "W_" + estId.replace("EST_", "");
}

interface ToktoState {
  wallets: Wallet[];
  ledger: LedgerEntry[];
  campaigns: Campaign[];
  coupons: Coupon[];
  auditLog: AuditEvent[];
  totalVolume: number;
  totalTakeRate: number;
  totalCollectiveFund: number;
  totalPlatformRevenue: number;
  lastSale: any;
  lastCoupon: Coupon | null;
  lastRedemption: any;
  processSale: (establishmentId: string, amount: number, mode: any, merchantWalletId: string) => void;
  redeemLastCoupon: () => void;
  resetToSeed: () => void;
  processDeposit: (type: "ADS_MEDIA" | "STORE_DEPOSIT", amount: number, walletId?: string) => void;
}

export const useToktoStore = create<ToktoState>((set, get) => ({
  wallets: seed.wallets,
  ledger: seed.ledger,
  campaigns: seed.campaigns,
  coupons: [],
  auditLog: [
    { id: "AUD_000", timestamp: "2026-11-25T00:00:00Z", type: "SYSTEM_INIT", message: "Sistema inicializado com seed contábil derivado do ledger" },
  ],
  totalVolume: seed.totalVolume,
  totalTakeRate: seed.totalTakeRate,
  totalCollectiveFund: seed.totalCollectiveFund,
  totalPlatformRevenue: seed.totalPlatformRevenue,
  lastSale: null,
  lastCoupon: null,
  lastRedemption: null,

  processSale: (establishmentId, amount, mode, merchantWalletId) => {
    const sim = simulateSale(establishmentId, amount, mode, merchantWalletId);
    const state = get();

    const wallets = state.wallets.map((w) => {
      const entries = sim.entries.flatMap((e) => [e.debit, e.credit]).filter((e) => e.walletId === w.id);
      if (entries.length === 0) return w;
      const delta = entries.reduce((acc, e) => acc + (e.side === "CREDIT" ? e.amount : -e.amount), 0);
      return { ...w, balance: Math.round((w.balance + delta) * 100) / 100 };
    });

    const newLedger = sim.entries.flatMap((e) => [e.debit, e.credit]);

    const campaign = findCrossSellCampaign(establishmentId, state.campaigns);
    let coupon: Coupon | null = null;
    let couponLedger: LedgerEntry[] = [];

    if (campaign) {
      const fundingWallet = wallets.find((w) => w.id === campaign.fundingWalletId);
      if (fundingWallet && fundingWallet.balance - fundingWallet.reserved > 0) {
        const issuance = issueCoupon(campaign, establishmentId, amount);
        coupon = issuance.coupon;
        couponLedger = [issuance.debitEntry, issuance.creditEntry];

        const updatedWallets = wallets.map((w) =>
          w.id === campaign.fundingWalletId
            ? { ...w, reserved: w.reserved + issuance.debitEntry.amount }
            : w
        );

        const newAudit: AuditEvent = {
          id: `AUD_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: "COUPON_ISSUED",
          message: `Cupom cruzado emitido: ${establishmentId} → ${campaign.targetId} (${issuance.coupon.discountType === "PERCENTUAL" ? `${issuance.coupon.discountValue * 100}%` : `${issuance.coupon.discountValue}`})`,
          amount: issuance.debitEntry.amount,
          walletId: campaign.fundingWalletId,
        };

        set({
          wallets: updatedWallets,
          ledger: [...couponLedger, ...newLedger, ...state.ledger],
          coupons: [issuance.coupon, ...state.coupons],
          auditLog: [newAudit, ...state.auditLog],
          totalVolume: Math.round((state.totalVolume + amount) * 100) / 100,
          totalTakeRate: Math.round((state.totalTakeRate + sim.takeRateResult.takeRateTotal) * 100) / 100,
          totalCollectiveFund: Math.round((state.totalCollectiveFund + sim.takeRateResult.collectiveFund) * 100) / 100,
          totalPlatformRevenue: Math.round((state.totalPlatformRevenue + sim.takeRateResult.platformRevenue) * 100) / 100,
          lastSale: sim,
          lastCoupon: issuance.coupon,
          lastRedemption: null,
        });
        return;
      }
    }

    const noCouponAudit: AuditEvent = {
      id: `AUD_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: "SALE_SIMULATED",
      message: `Venda simulada em ${establishmentId}: R$ ${amount.toFixed(2)} → Take Rate R$ ${sim.takeRateResult.takeRateTotal.toFixed(2)}`,
      amount,
    };

    set({
      wallets,
      ledger: [...newLedger, ...state.ledger],
      auditLog: [noCouponAudit, ...state.auditLog],
      totalVolume: Math.round((state.totalVolume + amount) * 100) / 100,
      totalTakeRate: Math.round((state.totalTakeRate + sim.takeRateResult.takeRateTotal) * 100) / 100,
      totalCollectiveFund: Math.round((state.totalCollectiveFund + sim.takeRateResult.collectiveFund) * 100) / 100,
      totalPlatformRevenue: Math.round((state.totalPlatformRevenue + sim.takeRateResult.platformRevenue) * 100) / 100,
      lastSale: sim,
      lastCoupon: null,
      lastRedemption: null,
    });
  },

  redeemLastCoupon: () => {
    const state = get();
    if (!state.lastCoupon || state.lastCoupon.status !== "ACTIVE") return;

    const redemption = redeemCoupon(state.lastCoupon);
    const now = new Date();
    const targetWalletId = establishmentToWallet(redemption.coupon.targetEstablishment);

    const updatedCoupons = state.coupons.map((c) =>
      c.id === redemption.coupon.id ? redemption.coupon : c
    );

    const updatedWallets = state.wallets.map((w) =>
      w.id === targetWalletId
        ? { ...w, balance: w.balance + redemption.creditEntry.amount }
        : w
    );

    const newAudit: AuditEvent = {
      id: `AUD_${Date.now()}`,
      timestamp: now.toISOString(),
      type: "COUPON_REDEEMED",
      message: `Cupom resgatado em ${targetWalletId} — dinheiro transferido do Fundo Coletivo`,
      amount: redemption.creditEntry.amount,
      walletId: targetWalletId,
    };

    set({
      wallets: updatedWallets,
      ledger: [redemption.debitEntry, redemption.creditEntry, ...state.ledger],
      coupons: updatedCoupons,
      auditLog: [newAudit, ...state.auditLog],
      lastRedemption: { ...redemption, targetWalletId },
      lastCoupon: redemption.coupon,
    });
  },

  resetToSeed: () => {
    set({
      wallets: seed.wallets,
      ledger: seed.ledger,
      campaigns: seed.campaigns,
      coupons: [],
      auditLog: [
        { id: "AUD_000", timestamp: "2026-11-25T00:00:00Z", type: "SYSTEM_INIT", message: "Sistema inicializado com seed contábil derivado do ledger" },
      ],
      totalVolume: seed.totalVolume,
      totalTakeRate: seed.totalTakeRate,
      totalCollectiveFund: seed.totalCollectiveFund,
      totalPlatformRevenue: seed.totalPlatformRevenue,
      lastSale: null,
      lastCoupon: null,
      lastRedemption: null,
    });
  },

  processDeposit: (type, amount, walletId) => {
    const state = get();
    const now = new Date();
    const txId = `TX_DEP_${Date.now()}`;
    const cents = Math.round(amount * 100);

    let targetWalletId: string;
    let sourceType: string;

    if (type === "ADS_MEDIA") {
      targetWalletId = "W_GENERAL_FUND";
      sourceType = "RETAIL_MEDIA";
    } else {
      targetWalletId = walletId || "W_GENERAL_FUND";
      sourceType = "MERCHANT_CONTRIBUTION";
    }

    const debitEntry: LedgerEntry = {
      id: `LE_D_${Date.now()}`,
      transactionId: txId,
      walletId: "W_EXTERNAL_SOURCE",
      side: "DEBIT",
      amount: cents,
      sourceType,
      createdAt: now.toISOString(),
    };

    const creditEntry: LedgerEntry = {
      id: `LE_C_${Date.now()}`,
      transactionId: txId,
      walletId: targetWalletId,
      side: "CREDIT",
      amount: cents,
      sourceType,
      createdAt: now.toISOString(),
    };

    const updatedWallets = state.wallets.map((w) =>
      w.id === targetWalletId ? { ...w, balance: w.balance + cents } : w
    );

    const auditMessage =
      type === "ADS_MEDIA"
        ? `Receita de Ads Media: ${brl(amount)} → Fundo Coletivo`
        : `Aporte direto: ${brl(amount)} → ${targetWalletId}`;

    const newAudit: AuditEvent = {
      id: `AUD_${Date.now()}`,
      timestamp: now.toISOString(),
      type: "DEPOSIT_SIMULATED",
      message: auditMessage,
      amount,
      walletId: targetWalletId,
    };

    set({
      wallets: updatedWallets,
      ledger: [debitEntry, creditEntry, ...state.ledger],
      auditLog: [newAudit, ...state.auditLog],
    });
  },
}));
