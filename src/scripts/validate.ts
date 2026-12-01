import { calculateTakeRate, validateTakeRate } from "../engine/takeRate";

const testCases = [
  { price: 100, mode: "LOW_MARGIN" as const, expected: { total: 15, fund: 2, revenue: 13 } },
  { price: 70, mode: "LOSS_LEADER" as const, expected: { total: 10.5, fund: 1.4, revenue: 9.1 } },
  { price: 250, mode: "LOW_MARGIN" as const, expected: { total: 37.5, fund: 5, revenue: 32.5 } },
  { price: 1, mode: "LOW_MARGIN" as const, expected: { total: 0.15, fund: 0.02, revenue: 0.13 } },
];

let passed = 0;
let failed = 0;

for (const tc of testCases) {
  const result = calculateTakeRate(tc.price, tc.mode);
  const ok =
    validateTakeRate(result) &&
    result.takeRateTotal === tc.expected.total &&
    result.collectiveFund === tc.expected.fund &&
    result.platformRevenue === tc.expected.revenue;

  if (ok) {
    console.log(`✅ R$ ${tc.price} → Take Rate R$ ${result.takeRateTotal} (fund R$ ${result.collectiveFund}, revenue R$ ${result.platformRevenue})`);
    passed++;
  } else {
    console.error(`❌ R$ ${tc.price} falhou`, result);
    failed++;
  }
}

console.log(`\nResultado: ${passed} passou, ${failed} falhou`);
process.exit(failed > 0 ? 1 : 0);
