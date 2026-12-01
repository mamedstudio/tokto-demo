import { LedgerEntry } from "@/lib/types";
import { brl } from "@/lib/money";
import { getTransactionLabel, getWalletLabel } from "@/lib/labels";

interface LedgerTableProps {
  entries: LedgerEntry[];
}

function computeBalances(entries: LedgerEntry[]) {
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

// Cores apenas para cofres INSTITUCIONAIS (não lojas)
const institutionalColors: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  W_GENERAL_FUND:        { bg: "bg-emerald-50",  border: "border-emerald-200",  text: "text-emerald-700",  dot: "bg-emerald-500" },
  W_TOKTO_REVENUE:       { bg: "bg-purple-50",   border: "border-purple-200",   text: "text-purple-700",   dot: "bg-purple-500" },
  W_COUPONS_PAYABLE:     { bg: "bg-gray-200",    border: "border-gray-400",     text: "text-gray-800",     dot: "bg-gray-600" },
  RECEIVABLES:           { bg: "bg-slate-100",   border: "border-slate-300",    text: "text-slate-700",    dot: "bg-slate-500" },
  W_EXTERNAL_SOURCE:     { bg: "bg-neutral-100", border: "border-neutral-300",  text: "text-neutral-700",  dot: "bg-neutral-500" },
};

function getInstitutionalColor(walletId: string) {
  return institutionalColors[walletId] || null;
}

// Cores para tipos de operação (blocos)
const operationColors = {
  SALE: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", label: "Venda" },
  COUPON: { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700", label: "Cupom" },
  OTHER: { bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-700", label: "Outros" },
};

function getOperationColor(sourceType: string) {
  if (sourceType === "SALE_CONFIRMED") return operationColors.SALE;
  if (sourceType.startsWith("COUPON")) return operationColors.COUPON;
  return operationColors.OTHER;
}

export function LedgerTable({ entries }: LedgerTableProps) {
  const recent = entries.slice(0, 15);
  const balances = computeBalances(entries);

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
          Transações relacionadas ficam agrupadas — cada bloco conta uma história completa
        </p>

        {/* Legenda */}
        <div className="mt-4 flex flex-wrap gap-3">
          <div className="inline-flex items-center gap-2 text-xs text-gray-600">
            <span className="h-3 w-3 rounded bg-emerald-200 border border-emerald-300"></span>
            Venda
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-gray-600">
            <span className="h-3 w-3 rounded bg-purple-200 border border-purple-300"></span>
            Cupom cruzado
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-gray-600">
            <span className="h-3 w-3 rounded bg-gray-200 border border-gray-300"></span>
            Outros
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {Object.entries(grouped).map(([txId, group]) => {
          const color = getOperationColor(group[0].sourceType);
          const debit = group.find((e) => e.side === "DEBIT");
          const credit = group.find((e) => e.side === "CREDIT");

          return (
            <div key={txId} className={`${color.bg} p-4`}>
              {/* Cabeçalho do grupo */}
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`rounded px-2 py-1 text-xs font-semibold ${color.border} ${color.bg} ${color.text} border`}>
                    {getTransactionLabel(group[0].sourceType)}
                  </span>
                  <span className="text-xs text-gray-500 font-mono">
                    {txId.slice(-8)}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {group[0].createdAt.slice(11, 19)}
                </span>
              </div>

              {/* Linhas da transação */}
              <div className="space-y-2">
                {group.map((e) => {
                  const bal = balances.get(e.id) || { before: 0, after: 0 };
                  const counterpart = e.side === "DEBIT" ? credit : debit;
                  const counterpartLabel = counterpart
                    ? getWalletLabel(counterpart.walletId)
                    : null;

                  // Narrativa: "Origem → Destino"
                  const narrative =
                    e.side === "DEBIT" && counterpart
                      ? `${getWalletLabel(e.walletId)} → ${counterpartLabel}`
                      : e.side === "CREDIT" && counterpart
                      ? `${counterpartLabel} → ${getWalletLabel(e.walletId)}`
                      : getWalletLabel(e.walletId);

                  // Cor do cofre (apenas se for institucional)
                  const walletColor = getInstitutionalColor(e.walletId);
                  const counterpartColor = counterpart ? getInstitutionalColor(counterpart.walletId) : null;

                  return (
                    <div
                      key={e.id}
                      className="flex items-center justify-between rounded-lg bg-white/60 px-3 py-2 border border-white"
                    >
                      {/* Narrativa com tags coloridas (só institucionais) */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-sm flex-wrap">
                          {walletColor ? (
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium border ${walletColor.border} ${walletColor.bg} ${walletColor.text}`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${walletColor.dot}`}></span>
                              {getWalletLabel(e.walletId)}
                            </span>
                          ) : (
                            <span className="font-medium text-gray-900">
                              {getWalletLabel(e.walletId)}
                            </span>
                          )}

                          <span className="text-gray-400 text-xs">
                            {e.side === "DEBIT" ? "→" : "←"}
                          </span>

                          {counterpartLabel && (
                            counterpartColor ? (
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium border ${counterpartColor.border} ${counterpartColor.bg} ${counterpartColor.text}`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${counterpartColor.dot}`}></span>
                                {counterpartLabel}
                              </span>
                            ) : (
                              <span className="font-medium text-gray-900">
                                {counterpartLabel}
                              </span>
                            )
                          )}

                          <span className={`text-xs ${e.side === "CREDIT" ? "text-emerald-600" : "text-red-600"}`}>
                            {e.side === "CREDIT" ? "↑" : "↓"}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Saldo: {brl(bal.before)} → {brl(bal.after)}
                        </p>
                      </div>

                      {/* Valor */}
                      <div className="text-right">
                        <p className={`font-mono font-semibold text-sm ${
                          e.side === "CREDIT" ? "text-emerald-600" : "text-red-600"
                        }`}>
                          {e.side === "CREDIT" ? "+" : "-"}{brl(e.amount)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
