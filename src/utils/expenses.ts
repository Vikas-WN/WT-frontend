/** Mirrors the backend's app/domain/expense_rules.py. */
const MAX_ITEM_AMOUNT = 500_000;
const RUPEES = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const AMOUNT_PATTERN = /^\d{1,6}(\.\d{1,2})?$/;

/** "1250.5" → "₹1,250.50" */
export function formatRupees(amount: string | number): string {
  const value = Number(amount);
  return Number.isFinite(value) ? RUPEES.format(value) : "";
}

export function isExpenseAmount(text: string): boolean {
  const amount = text.trim();
  return AMOUNT_PATTERN.test(amount) && Number(amount) > 0 && Number(amount) <= MAX_ITEM_AMOUNT;
}

/** Adds in whole paise, so 0.10 + 0.20 is 0.30. Amounts still being typed count as nothing. */
export function sumExpenseAmounts(amounts: readonly string[]): number {
  const paise = amounts.reduce((sum, text) => sum + (isExpenseAmount(text) ? Math.round(Number(text) * 100) : 0), 0);
  return paise / 100;
}
