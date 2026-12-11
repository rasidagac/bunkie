"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@ui/dialog";
import { useRouter } from "next/navigation";

import { HouseForm } from "@/components/features/group/house-form";

export default function CreateHousePage() {
  const router = useRouter();

  function handleOpenChange(open: boolean) {
    if (!open) router.back();
  }

  return (
    <Dialog defaultOpen onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-sm rounded-md">
        <DialogHeader>
          <DialogTitle>Create a House</DialogTitle>
          <DialogDescription>
            Create a new house to get started.
          </DialogDescription>
        </DialogHeader>
        <HouseForm mode="create" />
      </DialogContent>
    </Dialog>
  );
}
