"use server";

import { del } from "@vercel/blob";
import { z } from "zod";

import type { ExpenseCreateFormValues } from "@/types/expenses";

import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { getExpense } from "@/actions/expenses/getExpense";
import { revalidateHouse } from "@/actions/expenses/revalidateHouse";
import { formSchema } from "@/schema/expense";
import { getImageUrl } from "@/utils/image/get-image-url";
import { createClient } from "@/utils/supabase/server";

const originalExpense = z.object({
  amount: z.number(),
  currency: formSchema.shape.currency,
  image_url: z.string().nullable(),
  title: z.string(),
});

export async function updateExpense(
  id: string,
  groupId: string,
  original: z.infer<typeof originalExpense>,
  values: ExpenseCreateFormValues,
) {
  const input = formSchema.safeParse(values);
  const snapshot = originalExpense.safeParse(original);
  if (!input.success || !snapshot.success)
    return { error: "Check the expense details and try again." };

  const user = await getCurrentUser();
  const expense = await getExpense(groupId, id);
  const conflict = {
    conflict: true,
    error:
      "This expense changed. Close the editor and reopen it to review the latest details.",
  };
  if (!expense) return conflict;
  if (expense.user_id !== user.id)
    return { error: "Only the payer can edit this expense." };

  const before = snapshot.data;
  if (
    expense.amount !== before.amount ||
    expense.currency !== before.currency ||
    expense.image_url !== before.image_url ||
    expense.title !== before.title
  )
    return conflict;

  const { amount, currency, image, removeReceipt, title } = input.data;
  const supabase = await createClient();
  let receipt: null | string;
  try {
    receipt = await getImageUrl(image[0], groupId);
  } catch (error) {
    console.error(error);
    return {
      error:
        "Could not upload the receipt. Try again or remove the attachment.",
    };
  }
  const update = supabase
    .from("expenses")
    .update({
      amount,
      currency,
      ...(receipt || removeReceipt ? { image_url: receipt } : {}),
      title,
    })
    .eq("group_id", groupId)
    .eq("id", id)
    .eq("user_id", user.id)
    .eq("amount", before.amount)
    .eq("currency", before.currency)
    .eq("title", before.title);
  const { data, error } = await (
    before.image_url === null
      ? update.is("image_url", null)
      : update.eq("image_url", before.image_url)
  )
    .select("id")
    .maybeSingle();

  if (error || !data) {
    if (receipt && (!error || ["22023", "42501"].includes(error.code))) {
      await del(receipt).catch(console.error);
    }
    if (!error) return conflict;
    return {
      error:
        error?.code === "22023"
          ? error.message
          : "Could not update the expense.",
    };
  }

  revalidateHouse(groupId, id);
  return { error: null };
}
