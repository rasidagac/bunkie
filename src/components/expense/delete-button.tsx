"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui/alert-dialog";
import { Button } from "@ui/button";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { deleteExpense } from "@/actions/expenses/deleteExpense";

export function ExpenseDeleteButton({
  disabled,
  groupId,
  id,
  navigate,
  title,
}: {
  disabled?: boolean;
  groupId: string;
  id: string;
  navigate?: boolean;
  title: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const deleting = useRef(false);

  async function remove() {
    if (deleting.current) return;
    deleting.current = true;
    setPending(true);
    try {
      const result = await deleteExpense(groupId, id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Expense deleted");
      setOpen(false);
      if (navigate) router.replace(`/groups/${groupId}`);
    } catch {
      toast.error(
        "Could not confirm the deletion. Refresh to check the expense.",
      );
    } finally {
      deleting.current = false;
      setPending(false);
    }
  }

  return (
    <AlertDialog
      onOpenChange={(next) => {
        if (!deleting.current) setOpen(next);
      }}
      open={open}
    >
      <AlertDialogTrigger asChild>
        <Button
          aria-label={`Delete ${title}`}
          disabled={disabled || pending}
          size="icon"
          variant="ghost"
        >
          <Trash2 />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete expense?</AlertDialogTitle>
          <AlertDialogDescription>
            {title} and its shares will be permanently removed. Payments already
            recorded will stay in the ledger.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={(event) => {
              event.preventDefault();
              void remove();
            }}
            variant="destructive"
          >
            {pending ? "Deleting…" : "Delete expense"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
