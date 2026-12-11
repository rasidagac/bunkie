"use client";

import { DropdownMenuItem } from "@ui/dropdown-menu";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createClient } from "@/utils/supabase/client";

export default function UserDropdownContent() {
  const router = useRouter();

  async function handleSignOut() {
    const { error } = await createClient().auth.signOut();
    if (error) {
      toast.error("Could not sign out.");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <DropdownMenuItem
      className="text-destructive focus:text-destructive cursor-pointer"
      onSelect={handleSignOut}
    >
      <LogOut /> Sign out
    </DropdownMenuItem>
  );
}
