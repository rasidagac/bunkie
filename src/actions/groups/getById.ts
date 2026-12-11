"use server";

import { cache } from "react";
import { validate } from "uuid";

import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { createClient } from "@/utils/supabase/server";

export const getById = cache(async (id: string) => {
  if (!validate(id)) return null;

  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("memberships")
    .select("group:groups(id, name, code, created_at)")
    .eq("group_id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error("Could not load the house.", { cause: error });
  return data?.group ?? null;
});
