"use client";
import { ResetButton } from "@/components/dashboard/ResetButton";
import Link from "next/link";
import { useToktoStore } from "@/store/toktoStore";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { WalletTable } from "@/components/dashboard/WalletTable";
import { LedgerTable } from "@/components/dashboard/LedgerTable";
import { validateLedgerBalance } from "@/engine/ledger";
import {
  DollarSign,
  TrendingUp,
  Wallet,
  ShieldCheck,
  Activity,
} from "lucide-react";

export default function Home() {
  const { wallets, ledger, totalVolume, totalCollectiveFund, totalPlatformRevenue } =
    useToktoStore();

  const balanceCheck = validateLedgerBalance(ledger);
  const totalWalletBalance = wallets.reduce((sum, w) => sum + w.balance, 0);

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                TOKTO{" "}
                <span className="text-purple-600">
                  Financial Intelligence Engine
                </span>
              </h1>
              <p className="text-sm text-gray-500">
                Demo funcional — Manual de Engenharia v1.0
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/simulator"
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
              >
                🧪 Simular Venda
              </Link>
               <Link
                href="/audit"
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 border border-gray-200"
              >
                🛡️ Auditoria
              </Link>
              <ResetButton />
                <span className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>
                </span>
                Sistema operacional
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Volume de Vendas"
            value={totalVolume}
            icon={DollarSign}
            color="blue"
            subtitle="Total bruto movimentado"
            tooltip="Soma de todas as vendas processadas (base de cálculo do Take Rate)"
          />
          <KpiCard
            label="Arrecadação Fundo Coletivo (2%)"
            value={totalCollectiveFund}
            icon={ShieldCheck}
            color="green"
            subtitle="2% de todas as vendas → cofre W_GENERAL_FUND"
            tooltip="Total arrecadado de 2%. O saldo do cofre inclui também patrocínios institucionais."
          />
          <KpiCard
            label="Arrecadação Receita Tokto (13%)"
            value={totalPlatformRevenue}
            icon={TrendingUp}
            color="purple"
            subtitle="13% de todas as vendas → cofre W_TOKTO_REVENUE"
            tooltip="Total arrecadado de 13%. Não é lucro líquido — há reservas operacionais."
          />
          <KpiCard
            label="Saldo Total em Cofres"
            value={totalWalletBalance}
            icon={Wallet}
            color="orange"
            subtitle={`${wallets.length} carteiras ativas (contábil)`}
            tooltip="Soma dos saldos contábeis de todos os cofres (inclui aportes, patrocínios e subsídios)."
          />
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity
                className={`h-6 w-6 ${
                  balanceCheck.balanced ? "text-emerald-600" : "text-red-600"
                }`}
              />
              <div>
                <h3 className="font-semibold text-gray-900">
                  Validação Contábil em Tempo Real
                </h3>
                <p className="text-sm text-gray-500">
                  Partidas dobradas: débitos vs créditos
                </p>
              </div>
            </div>
            <div className="text-right">
              <p
                className={`text-lg font-bold ${
                  balanceCheck.balanced ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {balanceCheck.balanced ? "✓ BALANCEADO" : "✗ DESBALANCEADO"}
              </p>
              <p className="text-xs text-gray-500">
                Diferença: {balanceCheck.difference.toFixed(2)}
              </p>
            </div>
          </div>
        </section>

        <WalletTable wallets={wallets} />
        <LedgerTable entries={ledger} />

        <footer className="border-t border-gray-200 pt-6 text-center text-sm text-gray-500">
          <p>
            TOKTO Demo • Cada real possui origem, finalidade e histórico auditável
          </p>
          <p className="mt-1 text-xs">
            Pipeline: GitHub → Vercel (deploy automático a cada commit)
          </p>
        </footer>
      </div>
    </main>
  );
}
