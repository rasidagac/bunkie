import { z } from "zod";

import { isMoney } from "@/lib/money";
import { Constants } from "@/types/supabase";

export const RECEIPT_LIMIT = 3 * 1024 * 1024;
export const RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const formSchema = z.object({
  amount: z.coerce
    .number<number>()
    .refine(isMoney, "Enter a positive amount with up to two decimal places."),
  currency: z.enum(Constants.public.Enums.currency_enum),
  image: z.array(z.file().min(1).max(RECEIPT_LIMIT).mime(RECEIPT_TYPES)).max(1),
  removeReceipt: z.boolean(),
  title: z.string().trim().min(1, "Enter an expense title.").max(120),
});
