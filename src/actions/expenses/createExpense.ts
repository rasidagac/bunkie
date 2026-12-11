"use server";

import { del } from "@vercel/blob";
import { validate } from "uuid";

import type { ExpenseCreateFormValues } from "@/types/expenses";

import { revalidateHouse } from "@/actions/expenses/revalidateHouse";
import { getById } from "@/actions/groups/getById";
import { formSchema } from "@/schema/expense";
import { getImageUrl } from "@/utils/image/get-image-url";
import { createClient } from "@/utils/supabase/server";

export default async function createExpense(
  groupId: string,
  members: string[],
  values: ExpenseCreateFormValues,
  requestId: string,
) {
  const input = formSchema.safeParse(values);
  if (!input.success || !validate(requestId))
    return {
      error: "Check the expense details and try again.",
      status: "rejected",
    } as const;
  if (!(await getById(groupId)))
    return { error: "House not found.", status: "rejected" } as const;

  const supabase = await createClient();
  const { amount, currency, image, title } = input.data;
  let receipt: null | string;
  try {
    receipt = await getImageUrl(image[0], groupId);
  } catch (error) {
    console.error(error);
    return {
      error:
        "Could not upload the receipt. Try again or remove the attachment.",
      status: "uploadFailed",
    } as const;
  }

  const { data, error } = await supabase.rpc("create_equal_expense", {
    expected_members: members,
    expense_amount: amount,
    expense_currency: currency,
    expense_title: title,
    house_id: groupId,
    request_id: requestId,
    ...(receipt ? { receipt_url: receipt } : {}),
  });

  if (error) {
    if (!["22023", "42501", "P0001"].includes(error.code))
      return {
        error: "Could not confirm the save. Retry to check the same expense.",
        status: "unknown",
      } as const;

    if (receipt) await del(receipt).catch(console.error);
    return {
      error:
        error.code === "P0001"
          ? error.message
          : "Could not create the expense.",
      membershipChanged: error.code === "P0001",
      status: "rejected",
    } as const;
  }

  if (receipt) {
    // A replay can return an expense that already uses another upload.
    try {
      const { data: expense } = await supabase
        .from("expenses")
        .select("image_url")
        .eq("group_id", groupId)
        .eq("id", data)
        .maybeSingle();
      if (expense && expense.image_url !== receipt) await del(receipt);
    } catch (error) {
      console.error(error);
    }
  }

  revalidateHouse(groupId);
  return { id: data, status: "created" } as const;
}
