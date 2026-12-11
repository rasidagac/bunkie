"use server";

import { cache } from "react";

import { getById } from "@/actions/groups/getById";
import { createClient } from "@/utils/supabase/server";

export const getDebtsWithProfiles = cache(async (groupId: string) => {
  if (!(await getById(groupId))) return null;

  const supabase = await createClient();
  const [balances, payments] = await Promise.all([
    supabase
      .from("group_currency_balances")
      .select("balance, currency, user_id", { count: "exact" })
      .eq("group_id", groupId)
      .neq("balance", 0)
      .order("currency")
      .order("user_id"),
    supabase
      .from("payments")
      .select("id, amount, currency, payer_id, receiver_id")
      .eq("group_id", groupId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(10),
  ]);

  if (
    balances.error ||
    payments.error ||
    balances.count !== balances.data.length
  )
    return null;
  return { balances: balances.data, payments: payments.data };
});
