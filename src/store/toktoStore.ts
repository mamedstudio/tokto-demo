import { create } from "zustand";
import { Wallet, LedgerEntry, Campaign, AuditEvent } from "@/lib/types";
import { buildSeed } from "@/data/seed";
import { simulateSale } from "@/engine/simulator";
import { issueCoupon, Coupon } from "@/engine/couponEngine";
import { findCrossSellCampaign } from "@/engine/crossSell";
import { establishments } from "@/data/seed";

const seed = buildSeed();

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
  processSale: (establishmentId: string, amount: number, mode: any, merchantWalletId: string) => void;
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

  processSale: (establishmentId, amount, mode, merchantWalletId) => {
    const sim = simulateSale(establishmentId, amount, mode, merchantWalletId);
    const state = get();

    // Aplica lançamentos da venda
    const wallets = state.wallets.map((w) => {
      const entries = sim.entries.flatMap((e) => [e.debit, e.credit]).filter((e) => e.walletId === w.id);
      if (entries.length === 0) return w;
      const delta = entries.reduce((acc, e) => acc + (e.side === "CREDIT" ? e.amount : -e.amount), 0);
      return { ...w, balance: Math.round((w.balance + delta) * 100) / 100 };
    });

    const newLedger = sim.entries.flatMap((e) => [e.debit, e.credit]);

    // Busca campanha cruzada elegível
    const campaign = findCrossSellCampaign(establishmentId, state.campaigns);
    let coupon: Coupon | null = null;
    let couponLedger: LedgerEntry[] = [];

    if (campaign) {
      const fundingWallet = wallets.find((w) => w.id === campaign.fundingWalletId);
      if (fundingWallet && fundingWallet.balance - fundingWallet.reserved > 0) {
        const issuance = issueCoupon(campaign, establishmentId, amount);
        coupon = issuance.coupon;
        couponLedger = [issuance.reservationEntry];

        // Atualiza saldo do cofre financiador (reserva)
        const updatedWallets = wallets.map((w) =>
          w.id === campaign.fundingWalletId
            ? { ...w, reserved: w.reserved + issuance.reservationEntry.amount }
            : w
        );

        const newAudit: AuditEvent = {
          id: `AUD_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: "COUPON_ISSUED",
          message: `Cupom cruzado emitido: ${establishmentId} → ${campaign.targetId} (${issuance.coupon.discountType === "PERCENTUAL" ? `${issuance.coupon.discountValue * 100}%` : `${issuance.coupon.discountValue}`})`,
          amount: issuance.reservationEntry.amount,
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
        });
        return;
      }
    }

    // Sem cupom (sem campanha ou sem saldo)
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
    });
  },
}));
