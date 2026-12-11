import { Button } from "@ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getExpenseList } from "@/actions/expenses/getExpenseList";
import { getById } from "@/actions/groups/getById";
import { getMembers } from "@/actions/groups/getMembers";
import { ExpenseDrawer } from "@/components/expense/create-page/expense-drawer";
import { ExpensesTable } from "@/components/features/group/expenses-table";
import { GroupHeader } from "@/components/features/group/house-header";
import { NoExpense } from "@/components/features/group/no-expense";
import { DebtsDrawer } from "@/components/group/debts";
import { DebtsList } from "@/components/group/debts/list";
import { BreadcrumbWrapper } from "@/components/layout";

export default async function SingleGroupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const group = await getById(id);
  if (!group) notFound();

  const [{ data: expenses, hasMore }, members] = await Promise.all([
    getExpenseList(id),
    getMembers(id),
  ]);

  const createExpense = <ExpenseDrawer groupId={id} participants={members} />;

  return (
    <div className="space-y-6">
      <BreadcrumbWrapper />
      <GroupHeader groupCode={group.code} groupName={group.name} />
      <section aria-label="House members" className="space-y-2">
        <h2 className="text-sm font-semibold">Members</h2>
        <ul className="flex flex-wrap gap-2">
          {members.map(({ id, name }) => (
            <li className="bg-muted rounded-full px-3 py-1 text-sm" key={id}>
              {name}
            </li>
          ))}
        </ul>
      </section>
      <DebtsDrawer>
        <DebtsList groupId={id} />
      </DebtsDrawer>
      {expenses.length === 0 ? (
        <NoExpense action={createExpense} groupId={id} />
      ) : (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Latest expenses</h2>
            {createExpense}
          </div>
          <ExpensesTable data={expenses} groupId={id} />
          {hasMore && (
            <Button asChild variant="outline">
              <Link href={`/groups/${id}/expenses`}>All expenses</Link>
            </Button>
          )}
        </section>
      )}
    </div>
  );
}
