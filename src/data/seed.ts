import { Establishment, Sponsor, Wallet, Campaign, LedgerEntry } from "@/lib/types";

export const CONFIG = {
  takeRate: 0.15,
  collectiveFund: 0.02,
  platformRevenue: 0.13,
  currency: "BRL",
};

export const establishments: Establishment[] = [
  { id: "EST_PADARIA_SOL", name: "Padaria Sol", category: "PANIFICIO", lat: -23.5505, lng: -46.6333 },
  { id: "EST_FARMACIA_VIDA", name: "Farmácia Vida", category: "FARMACIA", lat: -23.5510, lng: -46.6340 },
  { id: "EST_POSTO_GASOL", name: "Posto Gasol", category: "COMBUSTIVEL", lat: -23.5520, lng: -46.6350 },
  { id: "EST_LANCHONETE_BOM", name: "Lanchonete do Bom", category: "LANCHONETE", lat: -23.5530, lng: -46.6360 },
];

export const sponsors: Sponsor[] = [
  { id: "SP_BEBIDAS_X", name: "Bebidas XPTO S.A.", type: "INDUSTRY" },
  { id: "SP_DISTRIB_Y", name: "Distribuidora Y", type: "DISTRIBUTOR" },
];

export const initialWallets: Wallet[] = [
  {
    id: "W_GENERAL_FUND",
    type: "GENERAL_FUND",
    balance: 14280.00,
    reserved: 3500.00,
    currency: "BRL",
  },
  {
    id: "W_TOKTO_REVENUE",
    type: "PLATFORM_REVENUE",
    balance: 92820.00,
    reserved: 0,
    currency: "BRL",
  },
  {
    id: "W_PADARIA_SOL",
    type: "MERCHANT_WALLET",
    owner: "EST_PADARIA_SOL",
    balance: 1200.00,
    reserved: 300.00,
    currency: "BRL",
  },
  {
    id: "W_POSTO_GASOL",
    type: "MERCHANT_WALLET",
    owner: "EST_POSTO_GASOL",
    balance: 850.00,
    reserved: 0,
    currency: "BRL",
  },
  {
    id: "W_SP_BEBIDAS_LANCHES",
    type: "PRODUCT_SPONSORSHIP_WALLET",
    owner: "SP_BEBIDAS_X",
    target: "LANCHONETE",
    balance: 10000.00,
    reserved: 4200.00,
    currency: "BRL",
  },
  {
    id: "W_STRATEGIC_FUEL",
    type: "STRATEGIC_SUBSIDY_WALLET",
    source: "GAS",
    target: "COMBUSTIVEL",
    balance: 5600.00,
    reserved: 1000.00,
    currency: "BRL",
  },
];

export const initialCampaigns: Campaign[] = [
  {
    id: "CMP_CROSS_PADARIA_FARMACIA",
    name: "Comprou pão? Leve desconto na farmácia",
    originId: "EST_PADARIA_SOL",
    targetId: "EST_FARMACIA_VIDA",
    fundingWalletId: "W_GENERAL_FUND",
    budget: 2000.00,
    used: 340.00,
    couponType: "PERCENTUAL",
    discount: 0.15,
    minCart: 50.00,
    maxDiscount: 30.00,
    status: "ACTIVE",
  },
  {
    id: "CMP_SP_LANCHONETE",
    name: "Lanche patrocinado Bebidas XPTO",
    originId: "SP_BEBIDAS_X",
    targetId: "EST_LANCHONETE_BOM",
    fundingWalletId: "W_SP_BEBIDAS_LANCHES",
    budget: 4200.00,
    used: 1280.00,
    couponType: "FIXED",
    discount: 5.00,
    minCart: 25.00,
    status: "ACTIVE",
  },
];

export const initialLedger: LedgerEntry[] = [
  { id: "LE_001", transactionId: "TX_HIST_001", walletId: "W_PADARIA_SOL", side: "CREDIT", amount: 85.00, sourceType: "SALE_CONFIRMED", createdAt: "2026-11-28T10:15:00Z" },
  { id: "LE_002", transactionId: "TX_HIST_001", walletId: "W_GENERAL_FUND", side: "CREDIT", amount: 2.00, sourceType: "SALE_CONFIRMED", createdAt: "2026-11-28T10:15:00Z" },
  { id: "LE_003", transactionId: "TX_HIST_001", walletId: "W_TOKTO_REVENUE", side: "CREDIT", amount: 13.00, sourceType: "SALE_CONFIRMED", createdAt: "2026-11-28T10:15:00Z" },
  { id: "LE_004", transactionId: "TX_HIST_002", walletId: "W_PADARIA_SOL", side: "CREDIT", amount: 1115.00, sourceType: "MERCHANT_CONTRIBUTION", createdAt: "2026-11-29T09:00:00Z" },
  { id: "LE_005", transactionId: "TX_HIST_003", walletId: "W_SP_BEBIDAS_LANCHES", side: "CREDIT", amount: 10000.00, sourceType: "PRODUCT_SPONSORSHIP", createdAt: "2026-11-25T08:00:00Z" },
  { id: "LE_006", transactionId: "TX_HIST_004", walletId: "W_STRATEGIC_FUEL", side: "CREDIT", amount: 5600.00, sourceType: "STRATEGIC_SUBSIDY", createdAt: "2026-11-20T12:00:00Z" },
];
