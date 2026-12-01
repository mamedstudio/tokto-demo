// Dicionário de traduções para a interface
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
  COUPON_RESERVED: "Cupom reservado",
  COUPON_REDEEMED: "Cupom resgatado",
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

export function getTransactionLabel(type: string): string {
  return transactionTypeLabels[type] || type;
}

export function getWalletLabel(id: string): string {
  return walletLabels[id] || id;
}

export function getAuditLabel(type: string): string {
  return auditTypeLabels[type] || type;
}
