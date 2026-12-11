"use server";

import { z } from "zod";

import { revalidateHouse } from "@/actions/expenses/revalidateHouse";
import { getById } from "@/actions/groups/getById";
import { isMoney } from "@/lib/money";
import { Constants } from "@/types/supabase";
import { createClient } from "@/utils/supabase/server";

const payment = z.object({
  amount: z.number().refine(isMoney),
  currency: z.enum(Constants.public.Enums.currency_enum),
  recipient: z.uuid(),
});

export async function recordPayment(
  groupId: string,
  values: z.infer<typeof payment>,
  requestId: string,
) {
  const input = payment.safeParse(values);
  if (
    !input.success ||
    !z.uuid().safeParse(requestId).success ||
    !(await getById(groupId))
  )
    return { error: "Check the payment details and try again." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("record_payment", {
    house_id: groupId,
    payment_amount: input.data.amount,
    payment_currency: input.data.currency,
    recipient_id: input.data.recipient,
    request_id: requestId,
  });

  if (error) {
    if (!["22023", "42501", "P0001"].includes(error.code))
      return {
        error:
          "Could not confirm the payment. Retry to check the same payment.",
        uncertain: true,
      };
    return {
      error:
        error.code === "P0001"
          ? error.message
          : error.code === "42501"
            ? "Both payment participants must still be house members."
            : "Check the payment details and try again.",
    };
  }

  revalidateHouse(groupId);
  return { error: null, id: data };
}
