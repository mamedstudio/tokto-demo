"use client";

import { useState } from "react";
import { useToktoStore } from "@/store/toktoStore";
import { establishments } from "@/data/seed";
import { brl } from "@/lib/money";
import { Megaphone, Building2, X } from "lucide-react";

export function DepositForm() {
  const { processDeposit } = useToktoStore();
  const [showAdsModal, setShowAdsModal] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [amount, setAmount] = useState("1000");
  const [selectedStore, setSelectedStore] = useState("EST_PADARIA_SOL");

  const handleAdsDeposit = () => {
    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) return;
    processDeposit("ADS_MEDIA", value);
    setShowAdsModal(false);
  };

  const handleStoreDeposit = () => {
    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) return;
    const walletId = "W_" + selectedStore.replace("EST_", "");
    processDeposit("STORE_DEPOSIT", value, walletId);
    setShowStoreModal(false);
  };

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-900">💰 Simular Depósitos</h2>
      <p className="mt-1 text-sm text-gray-500">
        Injete capital no sistema via publicidade ou aporte direto
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Botão Ads Media */}
        <button
          onClick={() => setShowAdsModal(true)}
          className="flex items-center gap-3 rounded-lg border-2 border-blue-200 bg-blue-50 p-4 text-left hover:bg-blue-100 transition-colors"
        >
          <div className="rounded-full bg-blue-600 p-2">
            <Megaphone className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-blue-900">Ads Media</p>
            <p className="text-xs text-blue-700">
              Receita de publicidade → Fundo Coletivo
            </p>
          </div>
        </button>

        {/* Botão Aporte Direto */}
        <button
          onClick={() => setShowStoreModal(true)}
          className="flex items-center gap-3 rounded-lg border-2 border-orange-200 bg-orange-50 p-4 text-left hover:bg-orange-100 transition-colors"
        >
          <div className="rounded-full bg-orange-600 p-2">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-orange-900">Aporte Direto</p>
            <p className="text-xs text-orange-700">
              Investimento direto → Cofre da loja
            </p>
          </div>
        </button>
      </div>

      {/* Modal Ads Media */}
      {showAdsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-blue-600" />
                Depósito Ads Media
              </h3>
              <button onClick={() => setShowAdsModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Simula receita de publicidade (retail media). O valor vai para o <strong>Fundo Coletivo</strong>.
            </p>
            <label className="block mb-4">
              <span className="text-sm font-medium text-gray-700">Valor (R$)</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                placeholder="1000"
              />
            </label>
            <div className="flex gap-2">
              <button
                onClick={handleAdsDeposit}
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Depositar
              </button>
              <button
                onClick={() => setShowAdsModal(false)}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Aporte Direto */}
      {showStoreModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-orange-600" />
                Aporte Direto para Loja
              </h3>
              <button onClick={() => setShowStoreModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Simula investimento direto no cofre de uma loja específica.
            </p>
            <label className="block mb-3">
              <span className="text-sm font-medium text-gray-700">Loja</span>
              <select
                value={selectedStore}
                onChange={(e) => setSelectedStore(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                {establishments.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block mb-4">
              <span className="text-sm font-medium text-gray-700">Valor (R$)</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                placeholder="1000"
              />
            </label>
            <div className="flex gap-2">
              <button
                onClick={handleStoreDeposit}
                className="flex-1 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
              >
                Depositar
              </button>
              <button
                onClick={() => setShowStoreModal(false)}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
