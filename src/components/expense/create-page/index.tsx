"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

import type { Participant } from "@/components/expense/expense-form";
import type { ExpenseCreateFormValues } from "@/types/expenses";

import createExpense from "@/actions/expenses/createExpense";
import { ExpenseForm } from "@/components/expense/expense-form";

export function CreatePage({
  groupId,
  onCreated,
  onSavingChange,
  onUncertainChange,
  participants,
}: {
  groupId: string;
  onCreated?: () => void;
  onSavingChange?: (saving: boolean) => void;
  onUncertainChange?: (uncertain: boolean) => void;
  participants: Participant[];
}) {
  const router = useRouter();
  const request = useRef<{
    id: string;
    members: string[];
    values: ExpenseCreateFormValues;
  } | null>(null);
  const [uncertain, setUncertain] = useState(false);

  function markUncertain(next: boolean) {
    setUncertain(next);
    onUncertainChange?.(next);
  }

  async function save(values: ExpenseCreateFormValues) {
    const attempt = (request.current ??= {
      id: crypto.randomUUID(),
      members: participants.map(({ id }) => id),
      values,
    });

    try {
      const result = await createExpense(
        groupId,
        attempt.members,
        attempt.values,
        attempt.id,
      );
      if (result.status !== "created") {
        toast.error(result.error);
        if (result.status === "unknown") {
          markUncertain(true);
        } else if (result.status === "rejected" || !uncertain) {
          request.current = null;
          markUncertain(false);
          if ("membershipChanged" in result && result.membershipChanged) {
            router.refresh();
          }
        }
        return;
      }
      request.current = null;
      markUncertain(false);
      toast.success("Expense created");
      if (onCreated) {
        onCreated();
        router.refresh();
      } else {
        router.replace(`/groups/${groupId}`);
      }
    } catch {
      markUncertain(true);
      toast.error(
        "Could not confirm the save. Retry to check the same expense.",
      );
    }
  }

  return (
    <ExpenseForm
      defaultValues={{
        amount: 0,
        currency: "TRY",
        image: [],
        removeReceipt: false,
        title: "",
      }}
      onSavingChange={onSavingChange}
      onValid={save}
      participants={participants}
      retrying={uncertain}
    />
  );
}
