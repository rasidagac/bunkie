"use server";

import { format } from "date-fns";
import { cache } from "react";

import type { ExpenseListItem } from "@/types/expenses";

import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { getById } from "@/actions/groups/getById";
import { formatMoney, toCents } from "@/lib/money";
import { createClient } from "@/utils/supabase/server";

export const getExpenseList = cache(
  async (groupId: string, offset = 0, limit = 10) => {
    if (!(await getById(groupId))) return { data: [], hasMore: false };
    const user = await getCurrentUser();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("expenses")
      .select(
        "*, profile:profiles(full_name, username), expense_splits(user_id, amount, is_settled)",
      )
      .eq("group_id", groupId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + limit);

    if (error) throw new Error("Could not load expenses.", { cause: error });

    return {
      data: data.slice(0, limit).map((expense): ExpenseListItem => {
        const { currency, expense_splits, user_id } = expense;
        const paidByCurrentUser = user_id === user.id;
        const openShares = expense_splits.filter(
          ({ is_settled }) => !is_settled,
        );
        const share = paidByCurrentUser
          ? openShares
              .filter((split) => split.user_id !== user.id)
              .reduce((sum, split) => sum + toCents(split.amount), 0)
          : toCents(
              openShares.find((split) => split.user_id === user.id)?.amount ??
                0,
            );

        return {
          amount: formatMoney(expense.amount, currency),
          canEdit: paidByCurrentUser,
          created_at: format(expense.created_at, "MMM dd"),
          debt: share
            ? {
                amount: formatMoney(share / 100, currency),
                text: paidByCurrentUser ? "Others’ shares" : "Your share",
              }
            : null,
          id: expense.id,
          image_url: expense.image_url,
          payer:
            expense.profile?.full_name ||
            expense.profile?.username ||
            "House member",
          title: expense.title,
        };
      }),
      hasMore: data.length > limit,
    };
  },
);
