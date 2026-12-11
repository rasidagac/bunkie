"use client";

import type { ComponentProps } from "react";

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
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { recordPayment } from "@/actions/debts/recordPayment";
import { formatMoney } from "@/lib/money";

export function RecordButton({
  groupId,
  payerName,
  payment,
  recipientName,
}: {
  groupId: string;
  payerName: string;
  payment: Parameters<typeof recordPayment>[1];
  recipientName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const saving = useRef(false);
  const request = useRef<{ id: string; payment: typeof payment } | null>(null);

  async function confirm(
    event: Parameters<
      NonNullable<ComponentProps<typeof AlertDialogAction>["onClick"]>
    >[0],
  ) {
    event.preventDefault();
    if (saving.current) return;
    saving.current = true;
    setPending(true);
    const attempt = (request.current ??= { id: crypto.randomUUID(), payment });
    try {
      const result = await recordPayment(groupId, attempt.payment, attempt.id);
      if (result.error) {
        toast.error(result.error);
        if ("uncertain" in result && result.uncertain) {
          setUncertain(true);
        } else {
          request.current = null;
          setUncertain(false);
          setOpen(false);
          router.refresh();
        }
        return;
      }
      request.current = null;
      setUncertain(false);
      setOpen(false);
      toast.success("Payment recorded");
    } catch {
      setUncertain(true);
      toast.error(
        "Could not confirm the payment. Retry to check the same payment.",
      );
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return (
    <AlertDialog
      onOpenChange={(next) => {
        if (!saving.current) setOpen(next);
      }}
      open={open}
    >
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="outline">
          Record payment
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Record this payment?</AlertDialogTitle>
          <AlertDialogDescription>
            {payerName} paid {recipientName}{" "}
            {formatMoney(payment.amount, payment.currency)}.{" "}
            {uncertain
              ? "Retry to check the same payment."
              : "Confirm after sending the money."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={pending} onClick={confirm}>
            {pending
              ? "Recording…"
              : uncertain
                ? "Retry payment"
                : "Confirm payment"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
