// The three funds of a collection challan. "key" starts the names of the challan's fields:
// baitulmalCash, baitulmalOnline, and for funds with a receipt book baitulmalFrom and so on.
export const FUNDS = [
  { key: "baitulmal", label: "Baitulmal", tone: "green", hasBook: true },
  { key: "madarsa", label: "Madarsa", tone: "blue", hasBook: true },
  { key: "fitra", label: "Fitra", tone: "purple", hasBook: false },
] as const;

export type Fund = (typeof FUNDS)[number];

const toAmount = (value: unknown) => Number(value) || 0;

// Cash, online and total of the amounts in a challan or a form
export function getChallanTotals(values: Record<string, unknown>) {
  const cash = FUNDS.reduce((sum, fund) => sum + toAmount(values[`${fund.key}Cash`]), 0);
  const online = FUNDS.reduce((sum, fund) => sum + toAmount(values[`${fund.key}Online`]), 0);
  return { cash, online, total: cash + online };
}
