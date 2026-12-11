import { z } from "zod";

export const createHouseSchema = z.object({
  title: z.string().trim().min(1, "Enter a house name.").max(100),
});

export const joinHouseSchema = z.object({
  code: z.string().trim().min(1, "Enter an invite code.").max(100),
});
