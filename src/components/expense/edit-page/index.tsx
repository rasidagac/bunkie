"use client";

import { Button } from "@ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import type { Participant } from "@/components/expense/expense-form";
import type { Expense, ExpenseCreateFormValues } from "@/types/expenses";

import { updateExpense } from "@/actions/expenses/updateExpense";
import { ExpenseDeleteButton } from "@/components/expense/delete-button";
import { ExpenseForm } from "@/components/expense/expense-form";

export function EditPage({
  expense,
  lockSplit,
  participants,
}: {
  expense: Expense;
  lockSplit: boolean;
  participants: Participant[];
}) {
  const { amount, currency, group_id, id, image_url, title } = expense;
  const router = useRouter();
  const [draft, setDraft] = useState<{
    lockSplit: boolean;
    original: Pick<Expense, "amount" | "currency" | "image_url" | "title">;
    participants: Participant[];
  } | null>(null);
  const [conflict, setConflict] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save(values: ExpenseCreateFormValues) {
    if (!draft || conflict) return;
    try {
      const result = await updateExpense(id, group_id, draft.original, values);
      if (result.error) {
        toast.error(result.error);
        if ("conflict" in result && result.conflict) {
          setConflict(true);
          router.refresh();
        }
        return;
      }
      toast.success("Expense updated");
      setDraft(null);
    } catch {
      toast.error("Could not update the expense.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          disabled={saving}
          onClick={() => {
            setConflict(false);
            setDraft(
              draft
                ? null
                : {
                    lockSplit,
                    original: { amount, currency, image_url, title },
                    participants,
                  },
            );
          }}
          variant="outline"
        >
          {draft ? "Cancel editing" : "Edit expense"}
        </Button>
        <ExpenseDeleteButton
          disabled={saving}
          groupId={group_id}
          id={id}
          navigate
          title={title}
        />
      </div>
      {conflict && (
        <p className="text-sm" role="status">
          This expense changed. Close the editor and reopen it to review the
          latest details.
        </p>
      )}
      {draft && (
        <ExpenseForm
          defaultValues={{
            amount: draft.original.amount,
            currency: draft.original.currency,
            image: [],
            removeReceipt: false,
            title: draft.original.title,
          }}
          editing
          hasReceipt={Boolean(draft.original.image_url)}
          lockSplit={draft.lockSplit}
          onSavingChange={setSaving}
          onValid={save}
          participants={draft.participants}
          saveDisabled={conflict}
        />
      )}
    </div>
  );
}
