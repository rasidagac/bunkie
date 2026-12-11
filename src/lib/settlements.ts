type Balance<Currency extends string> = {
  cents: number;
  currency: Currency;
  id: string;
};

export function suggestSettlements<Currency extends string>(
  balances: Balance<Currency>[],
) {
  const currencies = new Map<Currency, Balance<Currency>[]>();
  for (const balance of balances) {
    const entries = currencies.get(balance.currency) ?? [];
    entries.push(balance);
    currencies.set(balance.currency, entries);
  }

  return Array.from(currencies).flatMap(([currency, entries]) => {
    const debtors = entries
      .filter(({ cents }) => cents > 0)
      .sort((a, b) => b.cents - a.cents);
    const creditors = entries
      .filter(({ cents }) => cents < 0)
      .sort((a, b) => a.cents - b.cents);
    const settlements = [];
    let debtorIndex = 0;
    let creditorIndex = 0;
    let owed = debtors[0]?.cents ?? 0;
    let due = -(creditors[0]?.cents ?? 0);

    while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
      const cents = Math.min(owed, due);
      settlements.push({
        cents,
        currency,
        from: debtors[debtorIndex].id,
        to: creditors[creditorIndex].id,
      });
      owed -= cents;
      due -= cents;
      if (!owed) owed = debtors[++debtorIndex]?.cents ?? 0;
      if (!due) due = -(creditors[++creditorIndex]?.cents ?? 0);
    }

    return settlements;
  });
}
