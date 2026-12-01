// Dicionário de traduções + paleta visual por cofre
// Centraliza todos os rótulos técnicos → português claro

export const transactionTypeLabels: Record<string, string> = {
  SALE_CONFIRMED: "Venda confirmada",
  SALE_CANCELLED: "Venda cancelada",
  INSTITUTIONAL_SPONSORSHIP: "Patrocínio institucional",
  PRODUCT_SPONSORSHIP: "Patrocínio de produto",
  MERCHANT_CONTRIBUTION: "Aporte do lojista",
  STRATEGIC_SUBSIDY: "Subsídio estratégico",
  RETAIL_MEDIA: "Retail media",
  REFUND: "Reembolso",
  COUPON_RESERVED: "Reserva de cupom",
  COUPON_REDEEMED: "Resgate de cupom",
  COUPON_EXPIRED: "Cupom expirado",
  CROSS_SELL_ISSUED: "Cupom cruzado emitido",
};

export const walletLabels: Record<string, string> = {
  W_GENERAL_FUND: "Fundo Coletivo",
  W_TOKTO_REVENUE: "Receita Tokto",
  W_PADARIA_SOL: "Padaria Sol",
  W_POSTO_GASOL: "Posto Gasol",
  W_LANCHONETE_BOM: "Lanchonete do Bom",
  W_FARMACIA_VIDA: "Farmácia Vida",
  W_SP_BEBIDAS_LANCHES: "Patrocínio Bebidas",
  W_STRATEGIC_FUEL: "Subsídio Combustível",
  W_COUPONS_PAYABLE: "Cupons a pagar",
  RECEIVABLES: "A receber (cliente)",
  W_EXTERNAL_SOURCE: "Origem externa",
};

export const auditTypeLabels: Record<string, string> = {
  SYSTEM_INIT: "Sistema inicializado",
  SALE_SIMULATED: "Venda simulada",
  COUPON_ISSUED: "Cupom emitido",
  COUPON_REDEEMED: "Cupom resgatado",
};

// Paleta de cores por cofre (fundo + borda + texto)
export const walletColors: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  W_GENERAL_FUND:          { bg: "bg-emerald-50",  border: "border-emerald-200",  text: "text-emerald-700",  dot: "bg-emerald-500" },
  W_TOKTO_REVENUE:         { bg: "bg-purple-50",   border: "border-purple-200",   text: "text-purple-700",   dot: "bg-purple-500" },
  W_PADARIA_SOL:           { bg: "bg-amber-50",    border: "border-amber-200",    text: "text-amber-700",    dot: "bg-amber-500" },
  W_POSTO_GASOL:           { bg: "bg-blue-50",     border: "border-blue-200",     text: "text-blue-700",     dot: "bg-blue-500" },
  W_LANCHONETE_BOM:        { bg: "bg-pink-50",     border: "border-pink-200",     text: "text-pink-700",     dot: "bg-pink-500" },
  W_FARMACIA_VIDA:         { bg: "bg-cyan-50",     border: "border-cyan-200",     text: "text-cyan-700",     dot: "bg-cyan-500" },
  W_SP_BEBIDAS_LANCHES:    { bg: "bg-orange-50",   border: "border-orange-200",   text: "text-orange-700",   dot: "bg-orange-500" },
  W_STRATEGIC_FUEL:        { bg: "bg-red-50",      border: "border-red-200",      text: "text-red-700",      dot: "bg-red-500" },
  W_COUPONS_PAYABLE:       { bg: "bg-gray-100",    border: "border-gray-300",     text: "text-gray-700",     dot: "bg-gray-500" },
  RECEIVABLES:             { bg: "bg-slate-50",    border: "border-slate-200",    text: "text-slate-700",    dot: "bg-slate-500" },
  W_EXTERNAL_SOURCE:       { bg: "bg-neutral-100", border: "border-neutral-300",  text: "text-neutral-700",  dot: "bg-neutral-500" },
};

export function getTransactionLabel(type: string): string {
  return transactionTypeLabels[type] || type;
}

export function getWalletLabel(id: string): string {
  return walletLabels[id] || id;
}

export function getAuditLabel(type: string): string {
  return auditTypeLabels[type] || type;
}

export function getWalletColor(id: string) {
  return walletColors[id] || { bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-700", dot: "bg-gray-400" };
}
