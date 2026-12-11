import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { getDebtsWithProfiles } from "@/actions/debts/getDebtsWithProfiles";
import { getMembers } from "@/actions/groups/getMembers";
import { formatMoney, MAX_AMOUNT, toCents } from "@/lib/money";
import { suggestSettlements } from "@/lib/settlements";

import { RecordButton } from "./record-button";

export async function DebtsList({ groupId }: { groupId: string }) {
  const [result, members, user] = await Promise.all([
    getDebtsWithProfiles(groupId),
    getMembers(groupId),
    getCurrentUser(),
  ]);
  if (!result)
    return (
      <p className="px-4 py-2 text-sm">
        Could not load house balances. Reload to try again.
      </p>
    );

  const names = new Map(members.map(({ id, name }) => [id, name]));
  const nameOf = (id: string) => names.get(id) ?? "Former member";
  const debts = suggestSettlements(
    result.balances.flatMap(({ balance, currency, user_id }) =>
      balance && currency && user_id
        ? [{ cents: toCents(balance), currency, id: user_id }]
        : [],
    ),
  );

  return (
    <div className="mx-auto max-h-[45vh] w-full max-w-2xl space-y-5 overflow-auto px-4">
      {debts.length ? (
        <ul className="bg-card divide-y rounded-lg border px-3 text-sm">
          {debts.map(({ cents, currency, from, to }) => (
            <li className="space-y-2 py-2" key={`${currency}-${from}-${to}`}>
              <div className="flex justify-between gap-3">
                <span>
                  {nameOf(from)} owes {nameOf(to)}
                </span>
                <strong className="shrink-0 tabular-nums">
                  {formatMoney(cents / 100, currency)}
                </strong>
              </div>
              {user.id === from && names.has(to) && (
                <RecordButton
                  groupId={groupId}
                  key={cents}
                  payerName={nameOf(from)}
                  payment={{
                    amount: Math.min(cents / 100, MAX_AMOUNT),
                    currency,
                    recipient: to,
                  }}
                  recipientName={nameOf(to)}
                />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground py-2 text-sm">
          No outstanding debts.
        </p>
      )}
      {result.payments.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Recent payments</h3>
          <ul className="bg-card divide-y rounded-lg border px-3 text-sm">
            {result.payments.map((payment) => (
              <li className="flex justify-between gap-3 py-2" key={payment.id}>
                <span>
                  {nameOf(payment.payer_id)} paid {nameOf(payment.receiver_id)}
                </span>
                <span className="shrink-0 tabular-nums">
                  {formatMoney(payment.amount, payment.currency)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
