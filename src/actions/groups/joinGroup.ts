"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { joinHouseSchema } from "@/schema/group";
import { createClient } from "@/utils/supabase/server";

export async function joinGroup(values: { code: string }) {
  const input = joinHouseSchema.safeParse(values);
  if (!input.success) return { error: "Enter a valid invite code." };

  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_house", {
    invite_code: input.data.code,
  });

  if (error) {
    console.error(error);
    return { error: "Failed to join the house. Please try again." };
  }
  if (!data) return { error: "No house matches that invite code." };

  revalidatePath("/(protected)", "layout");
  redirect(`/groups/${data}`);
}
