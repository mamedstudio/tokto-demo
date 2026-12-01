import { Wallet } from "@/lib/types";
import { brl } from "@/lib/money";
import { getWalletLabel } from "@/lib/labels";
import { Wallet as WalletIcon } from "lucide-react";

interface WalletTableProps {
  wallets: Wallet[];
}

const walletTypeLabels: Record<string, string> = {
  GENERAL_FUND: "Fundo Coletivo (2%)",
  PLATFORM_REVENUE: "Receita Tokto (13%)",
  MERCHANT_WALLET: "Cofre do lojista",
  PRODUCT_SPONSORSHIP_WALLET: "Patrocínio de produto",
  STRATEGIC_SUBSIDY_WALLET: "Subsídio estratégico",
  INSTITUTIONAL_SPONSORSHIP_WALLET: "Patrocínio institucional",
  RETAIL_MEDIA_WALLET: "Retail media",
};

export function WalletTable({ wallets }: WalletTableProps) {
  return (
    <div className="rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden">
      <div className="border-b border-gray-100 p-6">
        <div className="flex items-center gap-2">
          <WalletIcon className="h-5 w-5 text-purple-600" />
          <h2 className="text-lg font-semibold text-gray-900">Cofres ativos</h2>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Saldo contábil, valor reservado e disponível de cada carteira
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-6 py-3 text-left">Cofre</th>
              <th className="px-6 py-3 text-left">Finalidade</th>
              <th className="px-6 py-3 text-right">Saldo contábil</th>
              <th className="px-6 py-3 text-right">Reservado</th>
              <th className="px-6 py-3 text-right">Disponível</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {wallets.map((w) => {
              const available = w.balance - w.reserved;
              return (
                <tr key={w.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {getWalletLabel(w.id)}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {walletTypeLabels[w.type] || w.type}
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-gray-900">
                    {brl(w.balance)}
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-orange-600">
                    {brl(w.reserved)}
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-semibold text-emerald-600">
                    {brl(available)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
