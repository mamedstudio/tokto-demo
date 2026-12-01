import { LedgerEntry } from "@/lib/types";
import { brl } from "@/lib/money";
import { getTransactionLabel, getWalletLabel } from "@/lib/labels";

interface LedgerTableProps {
  entries: LedgerEntry[];
}

export function LedgerTable({ entries }: LedgerTableProps) {
  const recent = entries.slice(0, 15);

  const grouped = recent.reduce<Record<string, LedgerEntry[]>>((acc, e) => {
    if (!acc[e.transactionId]) acc[e.transactionId] = [];
    acc[e.transactionId].push(e);
    return acc;
  }, {});

  return (
    <div className="rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden">
      <div className="border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          📒 Extrato de lançamentos
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Cada entrada tem uma contrapartida — débitos e créditos sempre se equilibram
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-6 py-3 text-left">Operação</th>
              <th className="px-6 py-3 text-left">Tipo</th>
              <th className="px-6 py-3 text-left">Conta</th>
              <th className="px-6 py-3 text-left">Movimento</th>
              <th className="px-6 py-3 text-right">Valor</th>
              <th className="px-6 py-3 text-left">Contrapartida</th>
              <th className="px-6 py-3 text-left">Horário</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {Object.entries(grouped).map(([txId, group]) => {
              const debit = group.find((e) => e.side === "DEBIT");
              const credit = group.find((e) => e.side === "CREDIT");
              const bgColor = group.some((e) => e.sourceType === "COUPON_RESERVED" || e.sourceType === "COUPON_REDEEMED")
                ? "bg-purple-50"
                : group.some((e) => e.sourceType === "SALE_CONFIRMED")
                ? "bg-emerald-50/30"
                : "bg-gray-50/30";

              return group.map((e, idx) => {
                const counterpart = e.side === "DEBIT" ? credit : debit;
                return (
                  <tr key={e.id} className={`${bgColor} hover:bg-opacity-60 transition-colors`}>
                    <td className="px-6 py-3 font-mono text-xs text-gray-500">
                      {e.id}
                      {idx === 0 && (
                        <span className="ml-2 text-[10px] text-gray-400">
                          ({txId.slice(-8)})
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-gray-700">
                      {getTransactionLabel(e.sourceType)}
                    </td>
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {getWalletLabel(e.walletId)}
                    </td>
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
                    <td
                      className={`px-6 py-3 text-right font-mono font-semibold ${
                        e.side === "CREDIT" ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {e.side === "CREDIT" ? "+" : "-"}
                      {brl(e.amount)}
                    </td>
                    <td className="px-6 py-3 text-xs text-gray-600">
                      {counterpart ? (
                        <span>
                          {e.side === "DEBIT" ? "→" : "←"}{" "}
                          <strong>{getWalletLabel(counterpart.walletId)}</strong>
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-xs text-gray-500">
                      {e.createdAt.slice(11, 19)}
                    </td>
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
