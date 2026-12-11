"use server";

import { cache } from "react";
import { validate } from "uuid";

import { getById } from "@/actions/groups/getById";
import { createClient } from "@/utils/supabase/server";

export const getExpense = cache(async (groupId: string, id: string) => {
  if (!validate(id) || !(await getById(groupId))) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expenses")
    .select(
      "*, payer:profiles(full_name, username), expense_splits(amount, user_id, is_settled, profile:profiles(full_name, username))",
    )
    .eq("group_id", groupId)
    .eq("id", id)
    .order("user_id", { referencedTable: "expense_splits" })
    .maybeSingle();

  if (error) throw new Error("Could not load the expense.", { cause: error });
  return data;
});
