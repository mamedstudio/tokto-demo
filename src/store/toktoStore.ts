import { create } from "zustand";
import { Wallet, LedgerEntry, Campaign, AuditEvent } from "@/lib/types";
import { buildSeed } from "@/data/seed";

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
  addLedgerEntry: (e: LedgerEntry) => void;
  creditWallet: (walletId: string, amount: number, txId: string, sourceType: any) => void;
  recordAudit: (e: AuditEvent) => void;
}

export const useToktoStore = create<ToktoState>((set) => ({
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

  addLedgerEntry: (entry) => set((s) => ({ ledger: [entry, ...s.ledger] })),
  creditWallet: (walletId, amount, txId, sourceType) =>
    set((s) => ({
      wallets: s.wallets.map((w) => (w.id === walletId ? { ...w, balance: w.balance + amount } : w)),
      ledger: [
        {
          id: `LE_${Date.now()}`,
          transactionId: txId,
          walletId,
          side: "CREDIT",
          amount,
          sourceType,
          createdAt: new Date().toISOString(),
        },
        ...s.ledger,
      ],
    })),
  recordAudit: (event) => set((s) => ({ auditLog: [event, ...s.auditLog] })),
}));
