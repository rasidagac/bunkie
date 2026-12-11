import type { z } from "zod";

import type { formSchema } from "@/schema/expense";
import type { Tables } from "@/types/supabase";

export type Expense = Tables<"expenses">;
export type ExpenseCreateFormValues = z.infer<typeof formSchema>;

export type ExpenseListItem = {
  amount: string;
  canEdit: boolean;
  created_at: string;
  debt: { amount: string; text: string } | null;
  id: string;
  image_url: null | string;
  payer: string;
  title: string;
};
