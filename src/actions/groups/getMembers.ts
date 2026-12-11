"use server";

import { cache } from "react";

import { getById } from "@/actions/groups/getById";
import { createClient } from "@/utils/supabase/server";

export const getMembers = cache(async (groupId: string) => {
  if (!(await getById(groupId))) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("memberships")
    .select("user_id, profile:profiles(full_name, username, avatar_url)")
    .eq("group_id", groupId)
    .order("user_id");

  if (error) throw new Error("Could not load house members.", { cause: error });
  return data.map(({ profile, user_id }) => ({
    avatar: profile?.avatar_url,
    id: user_id,
    name: profile?.full_name || profile?.username || "House member",
  }));
});
