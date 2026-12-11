"use server";

import { validate } from "uuid";

import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { getExpense } from "@/actions/expenses/getExpense";
import { revalidateHouse } from "@/actions/expenses/revalidateHouse";
import { getById } from "@/actions/groups/getById";
import { createClient } from "@/utils/supabase/server";

export async function deleteExpense(groupId: string, id: string) {
  const user = await getCurrentUser();
  if (!validate(id) || !(await getById(groupId)))
    return { error: "Expense not found." };

  const expense = await getExpense(groupId, id);
  if (!expense) {
    revalidateHouse(groupId, id);
    return { error: null };
  }
  if (expense.user_id !== user.id)
    return { error: "Only the payer can delete this expense." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expenses")
    .delete()
    .eq("group_id", groupId)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data)
    return {
      error: "Could not confirm the deletion. Refresh to check the expense.",
    };

  revalidateHouse(groupId, id);
  return { error: null };
}
