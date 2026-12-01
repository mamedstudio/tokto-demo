import { CONFIG } from "@/data/config";
import { calculateTakeRate } from "@/engine/takeRate";
import { cents } from "@/lib/money";
import { Wallet, LedgerEntry, Campaign, TransactionType, ProductMode } from "@/lib/types";

export const establishments = [
  { id: "EST_PADARIA_SOL", name: "Padaria Sol", category: "PANIFICIO", lat: -23.5505, lng: -46.6333 },
  { id: "EST_FARMACIA_VIDA", name: "Farmácia Vida", category: "FARMACIA", lat: -23.5510, lng: -46.6340 },
  { id: "EST_POSTO_GASOL", name: "Posto Gasol", category: "COMBUSTIVEL", lat: -23.5520, lng: -46.6350 },
  { id: "EST_LANCHONETE_BOM", name: "Lanchonete do Bom", category: "LANCHONETE", lat: -23.5530, lng: -46.6360 },
];

export const sponsors = [
  { id: "SP_BEBIDAS_X", name: "Bebidas XPTO S.A.", type: "INDUSTRY" },
  { id: "SP_DISTRIB_Y", name: "Distribuidora Y", type: "DISTRIBUTOR" },
];

// Conta de passagem (origem externa do dinheiro). NÃO aparece na tabela de cofres.
const EXTERNAL = "W_EXTERNAL_SOURCE";

// ---- Vendas históricas (cada uma fecha débito==crédito) ----
const sales: { est: string; amount: number; mode: ProductMode }[] = [
  { est: "W_PADARIA_SOL", amount: 1200, mode: "LOW_MARGIN" },
  { est: "W_POSTO_GASOL", amount: 3500, mode: "LOSS_LEADER" },
  { est: "W_LANCHONETE_BOM", amount: 900, mode: "LOW_MARGIN" },
  { est: "W_PADARIA_SOL", amount: 1500, mode: "LOW_MARGIN" },
  { est: "W_FARMACIA_VIDA", amount: 600, mode: "LOW_MARGIN" },
  { est: "W_POSTO_GASOL", amount: 2000, mode: "LOSS_LEADER" },
  { est: "W_LANCHONETE_BOM", amount: 1100, mode: "LOW_MARGIN" },
];

// ---- Aportes / patrocínios / subsídios ----
const contributions: { walletId: string; amount: number; type: TransactionType }[] = [
  { walletId: "W_PADARIA_SOL", amount: 5000, type: "MERCHANT_CONTRIBUTION" },
  { walletId: "W_POSTO_GASOL", amount: 3000, type: "MERCHANT_CONTRIBUTION" },
  { walletId: "W_SP_BEBIDAS_LANCHES", amount: 25000, type: "PRODUCT_SPONSORSHIP" },
  { walletId: "W_STRATEGIC_FUEL", amount: 8000, type: "STRATEGIC_SUBSIDY" },
  { walletId: "W_GENERAL_FUND", amount: 4000, type: "INSTITUTIONAL_SPONSORSHIP" },
];

// Definições de cofre (sem saldo — o saldo é DERIVADO do ledger)
const walletDefs: Omit<Wallet, "balance">[] = [
  { id: "W_GENERAL_FUND", type: "GENERAL_FUND", reserved: 1500, currency: "BRL" },
  { id: "W_TOKTO_REVENUE", type: "PLATFORM_REVENUE", reserved: 0, currency: "BRL" },
  { id: "W_PADARIA_SOL", type: "MERCHANT_WALLET", owner: "EST_PADARIA_SOL", reserved: 800, currency: "BRL" },
  { id: "W_POSTO_GASOL", type: "MERCHANT_WALLET", owner: "EST_POSTO_GASOL", reserved: 0, currency: "BRL" },
  { id: "W_LANCHONETE_BOM", type: "MERCHANT_WALLET", owner: "EST_LANCHONETE_BOM", reserved: 0, currency: "BRL" },
  { id: "W_FARMACIA_VIDA", type: "MERCHANT_WALLET", owner: "EST_FARMACIA_VIDA", reserved: 0, currency: "BRL" },
  { id: "W_SP_BEBIDAS_LANCHES", type: "PRODUCT_SPONSORSHIP_WALLET", owner: "SP_BEBIDAS_X", target: "LANCHONETE", reserved: 4200, currency: "BRL" },
  { id: "W_STRATEGIC_FUEL", type: "STRATEGIC_SUBSIDY_WALLET", source: "GAS", target: "COMBUSTIVEL", reserved: 1000, currency: "BRL" },
];

export function buildSeed() {
  const ledger: LedgerEntry[] = [];
  let seq = 0;
  let tx = 0;
  let hour = 8;
  const nid = (p: string) => `${p}_${String(++seq).padStart(3, "0")}`;
  const ts = () => `2026-11-25T${String(hour++).padStart(2, "0")}:00:00Z`;

  // Vendas → 3 créditos internos + 1 débito na conta externa
  for (const s of sales) {
    const r = calculateTakeRate(s.amount, s.mode);
    const t = `TX_H_${String(++tx).padStart(3, "0")}`;
    const merchantNet = cents(s.amount - r.takeRateTotal);
    ledger.push(
      { id: nid("LE"), transactionId: t, walletId: s.est, side: "CREDIT", amount: merchantNet, sourceType: "SALE_CONFIRMED", createdAt: ts() },
      { id: nid("LE"), transactionId: t, walletId: "W_GENERAL_FUND", side: "CREDIT", amount: r.collectiveFund, sourceType: "SALE_CONFIRMED", createdAt: ts() },
      { id: nid("LE"), transactionId: t, walletId: "W_TOKTO_REVENUE", side: "CREDIT", amount: r.platformRevenue, sourceType: "SALE_CONFIRMED", createdAt: ts() },
      { id: nid("LE"), transactionId: t, walletId: EXTERNAL, side: "DEBIT", amount: s.amount, sourceType: "SALE_CONFIRMED", createdAt: ts() },
    );
  }

  // Contribuições → 1 crédito interno + 1 débito externo
  for (const c of contributions) {
    const t = `TX_H_${String(++tx).padStart(3, "0")}`;
    ledger.push(
      { id: nid("LE"), transactionId: t, walletId: c.walletId, side: "CREDIT", amount: c.amount, sourceType: c.type, createdAt: ts() },
      { id: nid("LE"), transactionId: t, walletId: EXTERNAL, side: "DEBIT", amount: c.amount, sourceType: c.type, createdAt: ts() },
    );
  }

  // Saldo de cada cofre = soma dos créditos menos débitos NO LEDGER
  const balanceOf = (id: string) =>
    cents(ledger.filter((e) => e.walletId === id)
      .reduce((s, e) => (e.side === "CREDIT" ? s + e.amount : s - e.amount), 0));

  const wallets: Wallet[] = walletDefs.map((d) => ({ ...d, balance: balanceOf(d.id) }));

  const totalVolume = cents(sales.reduce((s, x) => s + x.amount, 0));
  const totalTakeRate = cents(sales.reduce((s, x) => s + x.amount * CONFIG.takeRate, 0));
  const totalCollectiveFund = cents(sales.reduce((s, x) => s + x.amount * CONFIG.collectiveFund, 0));
  const totalPlatformRevenue = cents(totalTakeRate - totalCollectiveFund);

  const campaigns: Campaign[] = [
    { id: "CMP_CROSS_PADARIA_FARMACIA", name: "Comprou pão? Leve desconto na farmácia", originId: "EST_PADARIA_SOL", targetId: "EST_FARMACIA_VIDA", fundingWalletId: "W_GENERAL_FUND", budget: 1500, used: 340, couponType: "PERCENTUAL", discount: 0.15, minCart: 50, maxDiscount: 30, status: "ACTIVE" },
    { id: "CMP_SP_LANCHONETE", name: "Lanche patrocinado Bebidas XPTO", originId: "SP_BEBIDAS_X", targetId: "EST_LANCHONETE_BOM", fundingWalletId: "W_SP_BEBIDAS_LANCHES", budget: 4200, used: 1280, couponType: "FIXED", discount: 5, minCart: 25, status: "ACTIVE" },
  ];

  return { wallets, ledger, campaigns, totalVolume, totalTakeRate, totalCollectiveFund, totalPlatformRevenue };
}

// Compat com imports antigos
const seed = buildSeed();
export const initialWallets = seed.wallets;
export const initialCampaigns = seed.campaigns;
export const initialLedger = seed.ledger;
