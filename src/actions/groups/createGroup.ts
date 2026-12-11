"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/actions/auth/getCurrentUser";
import { createHouseSchema } from "@/schema/group";
import { createClient } from "@/utils/supabase/server";

export async function createGroup(values: { title: string }) {
  const input = createHouseSchema.safeParse(values);
  if (!input.success) return { error: "Enter a valid house name." };

  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_house", {
    house_name: input.data.title,
  });

  if (error) {
    console.error(error);
    return error.code
      ? { error: "Failed to create the house. Please try again." }
      : {
          error:
            "Could not confirm the save. Check My Groups before creating the house again.",
          uncertain: true,
        };
  }

  revalidatePath("/(protected)", "layout");
  redirect(`/groups/${data}`);
}
