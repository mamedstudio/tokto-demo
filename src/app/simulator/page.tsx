"use client";
import { SaleForm } from "@/components/simulator/SaleForm";
import { DepositForm } from "@/components/simulator/DepositForm";
import { CouponDisplay } from "@/components/simulator/CouponDisplay";
import { useToktoStore } from "@/store/toktoStore";
import { WalletTable } from "@/components/dashboard/WalletTable";
import { LedgerTable } from "@/components/dashboard/LedgerTable";
import { validateLedgerBalance } from "@/engine/ledger";
import Link from "next/link";

export default function Simulator() {
  const { wallets, ledger, lastCoupon } = useToktoStore();
  const balance = validateLedgerBalance(ledger);

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">
            TOKTO <span className="text-purple-600">Simulador</span>
          </h1>
          <Link href="/" className="text-sm text-purple-600 hover:underline">← Dashboard</Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <SaleForm />
        <DepositForm />
        {lastCoupon && <CouponDisplay coupon={lastCoupon} />}
        <div className={`rounded-xl p-4 text-center font-semibold ${balance.balanced ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
          {balance.balanced ? "✓ Ledger continua BALANCEADO após a simulação" : "✗ DESBALANCEADO"} — diferença: {balance.difference.toFixed(2)}
        </div>
        <WalletTable wallets={wallets} />
        <LedgerTable entries={ledger} />
      </div>
    </main>
  );
}
