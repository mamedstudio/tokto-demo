"use client";

import { useToktoStore } from "@/store/toktoStore";
import { RotateCcw } from "lucide-react";

export function ResetButton() {
  const reset = useToktoStore((state) => state.resetToSeed);

  return (
    <button
      onClick={() => {
        if (confirm("Resetar demo para estado inicial?")) {
          reset();
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-200 border border-gray-200 transition-colors"
      title="Resetar todos os saldos e eventos para o estado inicial"
    >
      <RotateCcw className="h-3 w-3" />
      Reset Demo
    </button>
  );
}
