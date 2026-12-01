import { LedgerEntry } from "@/lib/types";
import { brl } from "@/lib/money";
import { getTransactionLabel, getWalletLabel, getWalletColor } from "@/lib/labels";

interface LedgerTableProps {
  entries: LedgerEntry[];
}

// Calcula saldo anterior e posterior de cada entrada
function computeBalances(entries: LedgerEntry[]) {
  // Ordena do mais antigo para o mais novo
  const sorted = [...entries].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const balances = new Map<string, number>();
  const result = new Map<string, { before: number; after: number }>();

  for (const e of sorted) {
    const current = balances.get(e.walletId) || 0;
    const delta = e.side === "CREDIT" ? e.amount : -e.amount;
    result.set(e.id, { before: current, after: current + delta });
    balances.set(e.walletId, current + delta);
  }

  return result;
}

export function LedgerTable({ entries }: LedgerTableProps) {
  const recent = entries.slice(0, 15);
  const balances = computeBalances(entries); // calcula com base no histórico completo

  const grouped = recent.reduce<Record<string, LedgerEntry[]>>((acc, e) => {
    if (!acc[e.transactionId]) acc[e.transactionId] = [];
    acc[e.transactionId].push(e);
    return acc;
  }, {});

  return (
    <div className="rounded-xl bg-white shadow-sm border border-gray-100 overflow-hidden">
      <div className="border-b border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          📒 Extrato de movimentações
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Cada operação mostra de onde saiu, para onde foi, e o saldo antes e depois
        </p>

        {/* Legenda de cores */}
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(getWalletColor("W_GENERAL_FUND") ? {} : {}).length === 0 && (
            <>
              <LegendDot color="bg-emerald-500" label="Fundo Coletivo" />
              <LegendDot color="bg-purple-500" label="Receita Tokto" />
              <LegendDot color="bg-amber-500" label="Padaria Sol" />
              <LegendDot color="bg-blue-500" label="Posto Gasol" />
              <LegendDot color="bg-pink-500" label="Lanchonete" />
              <LegendDot color="bg-cyan-500" label="Farmácia Vida" />
              <LegendDot color="bg-orange-500" label="Patrocínio Bebidas" />
              <LegendDot color="bg-red-500" label="Subsídio Combustível" />
              <LegendDot color="bg-gray-500" label="Cupons a pagar" />
            </>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">Operação</th>
              <th className="px-4 py-3 text-left">Narrativa</th>
              <th className="px-4 py-3 text-right">Saldo anterior</th>
              <th className="px-4 py-3 text-right">Valor</th>
              <th className="px-4 py-3 text-right">Saldo posterior</th>
              <th className="px-4 py-3 text-left">Horário</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {Object.entries(grouped).map(([txId, group]) => {
              const debit = group.find((e) => e.side === "DEBIT");
              const credit = group.find((e) => e.side === "CREDIT");
              const isCoupon = group.some((e) => e.sourceType.startsWith("COUPON"));
              const isSale = group.some((e) => e.sourceType === "SALE_CONFIRMED");
              const rowBg = isCoupon
                ? "bg-purple-50/50"
                : isSale
                ? "bg-emerald-50/30"
                : "bg-gray-50/30";

              return group.map((e, idx) => {
                const color = getWalletColor(e.walletId);
                const bal = balances.get(e.id) || { before: 0, after: 0 };
                const counterpart = e.side === "DEBIT" ? credit : debit;
                const counterpartLabel = counterpart
                  ? getWalletLabel(counterpart.walletId)
                  : null;

                // Narrativa: "Saiu de X → Entrou em Y"
                const narrative =
                  e.side === "DEBIT" && counterpart
                    ? `Saiu de ${getWalletLabel(e.walletId)} → Entrou em ${counterpartLabel}`
                    : e.side === "CREDIT" && counterpart
                    ? `Veio de ${counterpartLabel} → Entrou em ${getWalletLabel(e.walletId)}`
                    : `${getTransactionLabel(e.sourceType)} em ${getWalletLabel(e.walletId)}`;

                return (
                  <tr key={e.id} className={`${rowBg} hover:bg-opacity-80 transition-colors`}>
                    {/* Operação + tipo */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${color.dot}`}></span>
                        <div>
                          <p className="font-medium text-gray-900 text-xs">
                            {getTransactionLabel(e.sourceType)}
                          </p>
                          <p className="text-[10px] text-gray-400 font-mono">
                            {e.id.slice(-8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Narrativa com etiqueta colorida */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium border ${color.border} ${color.bg} ${color.text}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`}></span>
                          {getWalletLabel(e.walletId)}
                        </span>
                        <span className="text-gray-400 text-xs">
                          {e.side === "DEBIT" ? "→" : "←"}
                        </span>
                        {counterpartLabel && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium border ${
                              getWalletColor(counterpart.walletId).border
                            } ${getWalletColor(counterpart.walletId).bg} ${
                              getWalletColor(counterpart.walletId).text
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                getWalletColor(counterpart.walletId).dot
                              }`}
                            ></span>
                            {counterpartLabel}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Saldo anterior */}
                    <td className="px-4 py-3 text-right font-mono text-xs text-gray-500">
                      {brl(bal.before)}
                    </td>

                    {/* Valor */}
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`font-mono font-semibold text-sm ${
                          e.side === "CREDIT" ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {e.side === "CREDIT" ? "+" : "-"}
                        {brl(e.amount)}
                      </span>
                    </td>

                    {/* Saldo posterior */}
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-gray-900">
                      {brl(bal.after)}
                    </td>

                    {/* Horário */}
                    <td className="px-4 py-3 text-xs text-gray-500">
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

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 text-xs text-gray-600">
      <span className={`h-2 w-2 rounded-full ${color}`}></span>
      {label}
    </div>
  );
}
