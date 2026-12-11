import type { ReactNode } from "react";

import { PlusCircle, ReceiptText } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function NoExpense({
  action,
  groupId,
}: {
  action?: ReactNode;
  groupId: string;
}) {
  return (
    <div className="space-y-6">
      <div className="bg-card text-card-foreground space-y-4 rounded-xl border border-dashed px-4 py-8 text-center sm:py-12">
        <ReceiptText
          aria-hidden="true"
          className="text-muted-foreground mx-auto h-10 w-10"
        />
        <div>
          <p className="text-lg font-bold">No expenses yet</p>
          <p className="text-muted-foreground text-sm">
            Create your first expense to get started
          </p>
        </div>
        {action ?? (
          <Button asChild size="sm">
            <Link href={`/groups/${groupId}/create`}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Expense
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
