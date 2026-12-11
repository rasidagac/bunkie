import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
} from "@ui/breadcrumb";
import { Button } from "@ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getExpenseList } from "@/actions/expenses/getExpenseList";
import { getById } from "@/actions/groups/getById";
import { ExpensesTable } from "@/components/features/group/expenses-table";
import { NoExpense } from "@/components/features/group/no-expense";
import { BreadcrumbWrapper } from "@/components/layout";

const PAGE_SIZE = 25;

export default async function ExpensesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { id } = await params;
  const group = await getById(id);
  if (!group) notFound();

  const requested = Number((await searchParams).page ?? 1);
  const page =
    Number.isInteger(requested) && requested >= 1 && requested <= 1_000_000
      ? requested
      : 1;
  const { data, hasMore } = await getExpenseList(
    id,
    (page - 1) * PAGE_SIZE,
    PAGE_SIZE,
  );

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
      <h1 className="text-xl font-bold">All expenses</h1>
      {data.length ? (
        <ExpensesTable data={data} groupId={id} />
      ) : page === 1 ? (
        <NoExpense groupId={id} />
      ) : (
        <p>No expenses on this page.</p>
      )}
      <nav aria-label="Expense pages" className="flex gap-2">
        {page > 1 && (
          <Button asChild variant="outline">
            <Link href={`?page=${page - 1}`}>Previous</Link>
          </Button>
        )}
        {hasMore && (
          <Button asChild variant="outline">
            <Link href={`?page=${page + 1}`}>Next</Link>
          </Button>
        )}
      </nav>
    </div>
  );
}
