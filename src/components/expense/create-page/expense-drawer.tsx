"use client";

import { Button } from "@ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@ui/drawer";
import { PlusCircle } from "lucide-react";
import { useState } from "react";

import type { Participant } from "@/components/expense/expense-form";

import { CreatePage } from "./index";

export function ExpenseDrawer({
  groupId,
  participants,
}: {
  groupId: string;
  participants: Participant[];
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const dismissible = !saving && !uncertain;

  return (
    <Drawer dismissible={dismissible} onOpenChange={setOpen} open={open}>
      <DrawerTrigger asChild>
        <Button size="sm" variant="outline">
          <PlusCircle /> Create expense
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-xl overflow-auto p-4">
          <DrawerHeader className="px-0">
            <DrawerTitle>Create expense</DrawerTitle>
            <DrawerDescription>
              Review the split before saving.
            </DrawerDescription>
          </DrawerHeader>
          <CreatePage
            groupId={groupId}
            onCreated={() => setOpen(false)}
            onSavingChange={setSaving}
            onUncertainChange={setUncertain}
            participants={participants}
          />
          <DrawerClose asChild>
            <Button
              className="mt-3 w-full"
              disabled={!dismissible}
              variant="ghost"
            >
              Cancel
            </Button>
          </DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
