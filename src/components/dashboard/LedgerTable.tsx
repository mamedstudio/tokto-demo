import { LedgerEntry } from "@/lib/types";
import { brl } from "@/lib/money";
import { getTransactionLabel, getWalletLabel } from "@/lib/labels";

interface LedgerTableProps {
  entries: LedgerEntry[];
}

// Cores aplicadas DIRETAMENTE no texto do cofre
const walletTextColors: Record<string, string> = {
  W_GENERAL_FUND:        "text-emerald-600",
  W_TOKTO_REVENUE:       "text-purple-600",
  W_COUPONS_PAYABLE:     "text-gray-600",
  RECEIVABLES:           "text-slate-600",
  W_EXTERNAL_SOURCE:     "text-neutral-600",
};

function getWalletTextColor(walletId: string): string {
  return walletTextColors[walletId] || "text-gray-900"; // lojas = preto
}

export function LedgerTable({ entries }: LedgerTableProps) {
  const recent = entries.slice(0, 15);

  return (
    <div className="rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden">
      <div className="border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          📒 Extrato de lançamentos
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Cada linha é um lançamento contábil — cofres institucionais em cor, lojas em preto
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Tipo</th>
              <th className="px-6 py-3 text-left">Cofre</th>
              <th className="px-6 py-3 text-left">Lado</th>
              <th className="px-6 py-3 text-right">Valor</th>
              <th className="px-6 py-3 text-left">Contrapartida</th>
              <th className="px-6 py-3 text-left">Horário</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {recent.map((e) => {
              // Busca contrapartida (mesmo transactionId, lado oposto)
              const counterpart = entries.find(
                (x) => x.transactionId === e.transactionId && x.id !== e.id
              );
              const counterpartLabel = counterpart
                ? getWalletLabel(counterpart.walletId)
                : null;
              const counterpartColor = counterpart
                ? getWalletTextColor(counterpart.walletId)
                : "text-gray-500";

              return (
                <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                  {/* ID */}
                  <td className="px-6 py-3 font-mono text-xs text-gray-400">
                    {e.id.slice(-8)}
                  </td>

                  {/* Tipo */}
                  <td className="px-6 py-3 text-gray-700">
                    {getTransactionLabel(e.sourceType)}
                  </td>

                  {/* Cofre — COR APLICADA NO TEXTO */}
                  <td className="px-6 py-3 font-medium">
                    <span className={getWalletTextColor(e.walletId)}>
                      {getWalletLabel(e.walletId)}
                    </span>
                  </td>

                  {/* Lado */}
                  <td className="px-6 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                        e.side === "CREDIT"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {e.side === "CREDIT" ? "Entrada" : "Saída"}
                    </span>
                  </td>

                  {/* Valor — COR APLICADA NO NÚMERO */}
                  <td
                    className={`px-6 py-3 text-right font-mono font-semibold ${
                      e.side === "CREDIT" ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {e.side === "CREDIT" ? "+" : "-"}
                    {brl(e.amount)}
                  </td>

                  {/* Contrapartida */}
                  <td className="px-6 py-3 text-sm">
                    {counterpartLabel ? (
                      <span className={counterpartColor}>
                        {e.side === "CREDIT" ? "←" : "→"} {counterpartLabel}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>

                  {/* Horário */}
                  <td className="px-6 py-3 text-xs text-gray-500">
                    {e.createdAt.slice(11, 19)}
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
