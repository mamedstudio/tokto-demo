"use client";
import { useState } from "react";
import { useToktoStore } from "@/store/toktoStore";
import { establishments } from "@/data/seed";
import { brl } from "@/lib/money";
import { ProductMode } from "@/lib/types";
import { Play, Sparkles } from "lucide-react";

export function SaleForm() {
  const { processSale, lastSale } = useToktoStore();
  const [estId, setEstId] = useState("EST_PADARIA_SOL");
  const [amount, setAmount] = useState("100");
  const [mode, setMode] = useState<ProductMode>("LOW_MARGIN");

  const merchantWalletId = "W_" + estId.replace("EST_", "");

  const handleSimulate = () => {
    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) return;
    processSale(estId, value, mode, merchantWalletId);
  };

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-900">🧪 Simulador de Venda</h2>
      <p className="mt-1 text-sm text-gray-500">
        Injete uma venda e veja o dinheiro fluir para os cofres em tempo real
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="text-xs font-medium text-gray-700">Estabelecimento</span>
          <select
            value={estId}
            onChange={(e) => setEstId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
          >
            {establishments.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs font-medium text-gray-700">Preço ofertado (R$)</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100"
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-gray-700">Modalidade</span>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as ProductMode)}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
          >
            <option value="LOW_MARGIN">Pequena margem (lojista paga)</option>
            <option value="LOSS_LEADER">Produto-isca (cliente paga)</option>
          </select>
        </label>
      </div>

      <button
        onClick={handleSimulate}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
      >
        <Play className="h-4 w-4" /> Simular Venda
      </button>

      {lastSale && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-semibold text-emerald-800 flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> Venda processada — {brl(lastSale.offeredPrice)}
          </p>
          <ul className="mt-2 space-y-1 text-xs text-emerald-700">
            <li>
              → Fundo Coletivo (2%): <strong>{brl(lastSale.takeRateResult.collectiveFund)}</strong>
            </li>
            <li>
              → Receita Tokto (13%): <strong>{brl(lastSale.takeRateResult.platformRevenue)}</strong>
            </li>
            <li>
              → Responsável: <strong>
                {lastSale.takeRateResult.feePayer === "CUSTOMER" ? "CONSUMIDOR" : "LOJISTA"}
              </strong>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
