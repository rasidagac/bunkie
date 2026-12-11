"use client";

import type { SubmitHandler } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@ui/form";
import { Input } from "@ui/input";
import { useRef } from "react";
import { useForm, useWatch } from "react-hook-form";

import type { ExpenseCreateFormValues } from "@/types/expenses";

import { formatMoney, isMoney, splitEvenly, toCents } from "@/lib/money";
import { formSchema, RECEIPT_TYPES } from "@/schema/expense";
import { Constants } from "@/types/supabase";

export type Participant = { id: string; name: string };

interface ExpenseFormProps {
  defaultValues: ExpenseCreateFormValues;
  editing?: boolean;
  hasReceipt?: boolean;
  lockSplit?: boolean;
  onSavingChange?: (saving: boolean) => void;
  onValid: SubmitHandler<ExpenseCreateFormValues>;
  participants: Participant[];
  retrying?: boolean;
  saveDisabled?: boolean;
}

export function ExpenseForm({
  defaultValues,
  editing,
  hasReceipt,
  lockSplit,
  onSavingChange,
  onValid,
  participants,
  retrying,
  saveDisabled,
}: ExpenseFormProps) {
  const form = useForm({ defaultValues, resolver: zodResolver(formSchema) });
  const saving = useRef(false);
  const [amount, currency] = useWatch({
    control: form.control,
    name: ["amount", "currency"],
  });
  const shares = isMoney(Number(amount))
    ? splitEvenly(toCents(Number(amount)), participants.length)
    : [];
  const { isDirty, isSubmitting } = form.formState;

  return (
    <Form {...form}>
      <form
        className="grid max-w-xl gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (saving.current || saveDisabled) return;
          saving.current = true;
          onSavingChange?.(true);
          void form
            .handleSubmit(onValid)(event)
            .finally(() => {
              saving.current = false;
              onSavingChange?.(false);
            });
        }}
      >
        <fieldset className="grid gap-4" disabled={isSubmitting || retrying}>
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Expense title</FormLabel>
                <FormControl>
                  <Input {...field} maxLength={120} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      inputMode="decimal"
                      readOnly={lockSplit}
                      type="text"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="border-input bg-background h-9 rounded-md border px-3 text-sm"
                      disabled={lockSplit}
                    >
                      {Constants.public.Enums.currency_enum.map((code) => (
                        <option key={code}>{code}</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {shares.length > 0 && !lockSplit && (
            <section
              aria-label="Split preview"
              className="bg-muted rounded-lg p-3 text-sm"
            >
              <h2 className="font-semibold">Equal split</h2>
              <ul className="mt-2 max-h-40 space-y-1 overflow-auto">
                {participants.map((participant, index) => (
                  <li
                    className="flex justify-between gap-3"
                    key={participant.id}
                  >
                    <span>{participant.name}</span>
                    <span className="shrink-0 tabular-nums">
                      {formatMoney(shares[index] / 100, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <FormField
            control={form.control}
            name="image"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {hasReceipt ? "Replace receipt" : "Receipt (optional)"}
                </FormLabel>
                <FormControl>
                  <Input
                    accept={RECEIPT_TYPES.join(",")}
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={(event) =>
                      field.onChange(Array.from(event.target.files ?? []))
                    }
                    ref={field.ref}
                    type="file"
                  />
                </FormControl>
                <p className="text-muted-foreground text-xs">
                  JPEG, PNG, or WebP up to 3 MB.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />
          {hasReceipt && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...form.register("removeReceipt")} />{" "}
              Remove current receipt
            </label>
          )}
        </fieldset>
        {retrying && (
          <p className="text-sm" role="status">
            The save could not be confirmed. Retry to check the same expense.
          </p>
        )}
        <Button
          disabled={isSubmitting || (!isDirty && !retrying) || saveDisabled}
          type="submit"
        >
          {isSubmitting
            ? "Saving…"
            : retrying
              ? "Retry save"
              : editing
                ? "Save changes"
                : "Create expense"}
        </Button>
      </form>
    </Form>
  );
}
