import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
} from "@ui/breadcrumb";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { getExpense } from "@/actions/expenses/getExpense";
import { getById } from "@/actions/groups/getById";
import { EditPage } from "@/components/expense/edit-page";
import { BreadcrumbWrapper } from "@/components/layout";
import { formatMoney } from "@/lib/money";
import { displayReceipt } from "@/utils/image/display-receipt";

export default async function ExpensePage({
  params,
}: {
  params: Promise<{ expenseId: string; id: string }>;
}) {
  const { expenseId, id } = await params;
  const [group, expense, user] = await Promise.all([
    getById(id),
    getExpense(id, expenseId),
    getCurrentUser(),
  ]);
  if (!group || !expense) notFound();

  const { expense_splits: splits } = expense;
  const participants = splits.map((split) => ({
    id: split.user_id,
    name: split.profile?.full_name || split.profile?.username || "House member",
  }));
  const receipt = displayReceipt(expense.image_url);

  return (
    <div className="space-y-4">
      <BreadcrumbWrapper>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href={`/groups/${id}`}>{group.name}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbWrapper>
      <h1 className="text-xl font-semibold">{expense.title}</h1>
      <p>
        {expense.payer?.full_name || expense.payer?.username || "House member"}{" "}
        paid <strong>{formatMoney(expense.amount, expense.currency)}</strong>
      </p>
      {receipt && (
        <Image
          alt={`Receipt for ${expense.title}`}
          className="h-auto max-h-96 w-auto max-w-full rounded-md object-contain"
          height={480}
          src={receipt}
          width={480}
        />
      )}
      {splits.length > 0 && (
        <section className="bg-muted max-w-xl rounded-lg p-4">
          <h2 className="font-semibold">Recorded shares</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {splits.map((split, index) => (
              <li className="flex justify-between gap-2" key={split.user_id}>
                {participants[index].name}
                <span>
                  {formatMoney(split.amount, expense.currency)}
                  {split.is_settled ? " · Paid" : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {user.id === expense.user_id && (
        <EditPage
          expense={expense}
          lockSplit={
            expense.split_type !== "equal" ||
            splits.length === 0 ||
            splits.some(({ is_settled }) => is_settled)
          }
          participants={participants}
        />
      )}
    </div>
  );
}
