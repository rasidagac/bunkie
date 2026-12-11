export const MAX_AMOUNT = 99_999_999.99;

export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat("en", {
    currency,
    currencyDisplay: "code",
    style: "currency",
  }).format(amount);
}

export function isMoney(amount: number) {
  return amount > 0 && amount <= MAX_AMOUNT && amount === toCents(amount) / 100;
}

export function splitEvenly(totalCents: number, count: number) {
  const share = Math.floor(totalCents / count);
  const remainder = totalCents % count;
  return Array.from(
    { length: count },
    (_, index) => share + Number(index < remainder),
  );
}

export function toCents(amount: number) {
  return Math.round(amount * 100);
}
