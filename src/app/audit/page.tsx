"use client";

import { useToktoStore } from "@/store/toktoStore";
import Link from "next/link";
import { Activity, Shield, ArrowLeft, Ticket, DollarSign } from "lucide-react";
import { getAuditLabel } from "@/lib/labels";
import { brl } from "@/lib/money";
import { getWalletLabel } from "@/lib/labels";

export default function AuditPage() {
  const { auditLog } = useToktoStore();

  const getIcon = (type: string) => {
    if (type.includes("COUPON")) return <Ticket className="h-4 w-4 text-purple-600" />;
    if (type.includes("SALE")) return <DollarSign className="h-4 w-4 text-emerald-600" />;
    return <Activity className="h-4 w-4 text-blue-600" />;
  };

  const getColor = (type: string) => {
    if (type.includes("COUPON")) return "border-purple-200 bg-purple-50";
    if (type.includes("SALE")) return "border-emerald-200 bg-emerald-50";
    return "border-blue-200 bg-blue-50";
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-gray-500 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Shield className="h-6 w-6 text-gray-700" />
                TOKTO <span className="text-purple-600">Histórico de operações</span>
              </h1>
              <p className="text-sm text-gray-500">Registro completo de todas as movimentações</p>
            </div>
          </div>
          <Link href="/simulator" className="text-sm text-purple-600 hover:underline">
            ← Simulador
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-6 rounded-lg bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <div className="rounded-full bg-amber-100 p-1">
            <Shield className="h-4 w-4 text-amber-600" />
          </div>
          <div>
            <h3 className="font-semibold text-amber-900">Modo auditoria</h3>
            <p className="text-sm text-amber-800">
              Este registro mostra cada evento do motor financeiro. Em produção, estes registros seriam assinados digitalmente e enviados para um livro-razão imutável.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {auditLog.length === 0 ? (
            <p className="text-center text-gray-500 py-10">Nenhum evento registrado ainda.</p>
          ) : (
            auditLog.map((event) => (
              <div
                key={event.id}
                className={`relative flex gap-4 rounded-lg border p-4 ${getColor(event.type)} transition-all hover:shadow-md`}
              >
                <div className="flex-shrink-0 mt-1">
                  {getIcon(event.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-gray-500">
                      {getAuditLabel(event.type)}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(event.timestamp).toLocaleString("pt-BR")}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{event.message}</p>
                  {event.amount && (
                    <p className="text-xs text-gray-600 mt-1">
                      Valor envolvido: <strong>{brl(event.amount)}</strong>
                    </p>
                  )}
                  {event.walletId && (
                    <p className="text-xs text-gray-500 mt-1">
                      Cofre afetado: <span className="font-mono">{getWalletLabel(event.walletId)}</span>
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
