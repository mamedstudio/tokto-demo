import { create } from "zustand";
import { Wallet, LedgerEntry, Campaign, AuditEvent } from "@/lib/types";
import { buildSeed } from "@/data/seed";
import { simulateSale } from "@/engine/simulator";

const seed = buildSeed();

interface ToktoState {
  wallets: Wallet[];
  ledger: LedgerEntry[];
  campaigns: Campaign[];
  auditLog: AuditEvent[];
  totalVolume: number;
  totalTakeRate: number;
  totalCollectiveFund: number;
  totalPlatformRevenue: number;
  lastSale: any;
  processSale: (establishmentId: string, amount: number, mode: any, merchantWalletId: string) => void;
}

export const useToktoStore = create<ToktoState>((set, get) => ({
  wallets: seed.wallets,
  ledger: seed.ledger,
  campaigns: seed.campaigns,
  auditLog: [
    { id: "AUD_000", timestamp: "2026-11-25T00:00:00Z", type: "SYSTEM_INIT", message: "Sistema inicializado com seed contábil derivado do ledger" },
  ],
  totalVolume: seed.totalVolume,
  totalTakeRate: seed.totalTakeRate,
  totalCollectiveFund: seed.totalCollectiveFund,
  totalPlatformRevenue: seed.totalPlatformRevenue,
  lastSale: null,

  processSale: (establishmentId, amount, mode, merchantWalletId) => {
    const sim = simulateSale(establishmentId, amount, mode, merchantWalletId);
    set((s) => {
      // aplica todos os lançamentos (créditos somam, débitos subtraem)
      const wallets = s.wallets.map((w) => {
        const entries = sim.entries.flatMap((e) => [e.debit, e.credit]).filter((e) => e.walletId === w.id);
        if (entries.length === 0) return w;
        const delta = entries.reduce((acc, e) => acc + (e.side === "CREDIT" ? e.amount : -e.amount), 0);
        return { ...w, balance: Math.round((w.balance + delta) * 100) / 100 };
      });
      const newLedger = sim.entries.flatMap((e) => [e.debit, e.credit]);
      const newAudit: AuditEvent = {
        id: `AUD_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: "SALE_SIMULATED",
        message: `Venda simulada em ${establishmentId}: R$ ${amount.toFixed(2)} → Take Rate R$ ${sim.takeRateResult.takeRateTotal.toFixed(2)}`,
        amount,
      };
      return {
        wallets,
        ledger: [...newLedger, ...s.ledger],
        auditLog: [newAudit, ...s.auditLog],
        totalVolume: Math.round((s.totalVolume + amount) * 100) / 100,
        totalTakeRate: Math.round((s.totalTakeRate + sim.takeRateResult.takeRateTotal) * 100) / 100,
        totalCollectiveFund: Math.round((s.totalCollectiveFund + sim.takeRateResult.collectiveFund) * 100) / 100,
        totalPlatformRevenue: Math.round((s.totalPlatformRevenue + sim.takeRateResult.platformRevenue) * 100) / 100,
        lastSale: sim,
      };
    });
  },
}));
