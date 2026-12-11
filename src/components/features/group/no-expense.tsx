import type { ReactNode } from "react";

import { Frown, PlusCircle } from "lucide-react";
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
      <div className="space-y-4 rounded-lg border-2 border-dashed p-6 text-center">
        <Frown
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
