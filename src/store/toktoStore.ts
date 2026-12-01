import { create } from "zustand";
import { Wallet, LedgerEntry, Campaign, AuditEvent } from "@/lib/types";
import { initialWallets, initialCampaigns, initialLedger } from "@/data/seed";

interface ToktoState {
  wallets: Wallet[];
  ledger: LedgerEntry[];
  campaigns: Campaign[];
  auditLog: AuditEvent[];
  totalVolume: number;
  totalTakeRate: number;
  totalCollectiveFund: number;
  totalPlatformRevenue: number;
  addLedgerEntry: (entry: LedgerEntry) => void;
  creditWallet: (walletId: string, amount: number, txId: string, sourceType: any) => void;
  recordAudit: (event: AuditEvent) => void;
  resetToSeed: () => void;
}

export const useToktoStore = create<ToktoState>((set, get) => ({
  wallets: initialWallets,
  ledger: initialLedger,
  campaigns: initialCampaigns,
  auditLog: [
    {
      id: "AUD_000",
      timestamp: new Date().toISOString(),
      type: "SYSTEM_INIT",
      message: "Sistema inicializado com seed contábil",
    },
  ],
  totalVolume: 45000.0,
  totalTakeRate: 6750.0,
  totalCollectiveFund: 900.0,
  totalPlatformRevenue: 5850.0,

  addLedgerEntry: (entry) =>
    set((state) => ({ ledger: [entry, ...state.ledger] })),

  creditWallet: (walletId, amount, txId, sourceType) =>
    set((state) => {
      const wallets = state.wallets.map((w) =>
        w.id === walletId ? { ...w, balance: w.balance + amount } : w
      );
      const entry: LedgerEntry = {
        id: `LE_${Date.now()}`,
        transactionId: txId,
        walletId,
        side: "CREDIT",
        amount,
        sourceType,
        createdAt: new Date().toISOString(),
      };
      return { wallets, ledger: [entry, ...state.ledger] };
    }),

  recordAudit: (event) =>
    set((state) => ({ auditLog: [event, ...state.auditLog] })),

  resetToSeed: () =>
    set({
      wallets: initialWallets,
      ledger: initialLedger,
      campaigns: initialCampaigns,
    }),
}));
