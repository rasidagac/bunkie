import Image from "next/image";
import Link from "next/link";

import type { ExpenseListItem } from "@/types/expenses";

import { ExpenseDeleteButton } from "@/components/expense/delete-button";
import { displayReceipt } from "@/utils/image/display-receipt";

export function ExpensesTable({
  data,
  groupId,
}: {
  data: ExpenseListItem[];
  groupId: string;
}) {
  return (
    <ul className="bg-card text-card-foreground divide-y rounded-lg border">
      {data.map((expense) => (
        <li className="flex items-center gap-1 p-2" key={expense.id}>
          <Link
            className="hover:bg-muted flex min-w-0 flex-1 items-center gap-2 rounded-md p-1"
            href={`/groups/${groupId}/expenses/${expense.id}`}
          >
            <Image
              alt=""
              className="size-9 rounded-lg object-cover sm:size-11"
              height={36}
              src={displayReceipt(expense.image_url) || "/receipt-text.svg"}
              width={36}
            />
            <div className="min-w-0 grow">
              <p className="truncate text-sm font-semibold">{expense.title}</p>
              <p className="text-muted-foreground text-xs">
                {expense.payer} · {expense.created_at}
              </p>
            </div>
            <div className="shrink-0 text-right text-sm tabular-nums">
              <p>{expense.amount}</p>
              {expense.debt && (
                <p className="text-muted-foreground text-xs">
                  {expense.debt.text} {expense.debt.amount}
                </p>
              )}
            </div>
          </Link>
          {expense.canEdit && (
            <ExpenseDeleteButton
              groupId={groupId}
              id={expense.id}
              title={expense.title}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
