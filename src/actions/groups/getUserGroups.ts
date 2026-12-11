"use server";

import { cache } from "react";

import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { createClient } from "@/utils/supabase/server";

export const getUserGroups = cache(async () => {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("memberships")
    .select("groups(id, name, code, created_at)")
    .eq("user_id", user.id)
    .order("created_at")
    .order("id");

  if (error) throw new Error("Could not load your houses.", { cause: error });
  return data.flatMap(({ groups }) => (groups ? [groups] : []));
});
