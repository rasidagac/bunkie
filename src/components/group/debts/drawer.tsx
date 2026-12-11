"use client";

import type { ReactNode } from "react";

import { Button } from "@ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@ui/drawer";
import { Eye } from "lucide-react";

export function DebtsDrawer({ children }: { children: ReactNode }) {
  return (
    <Drawer autoFocus>
      <DrawerTrigger asChild>
        <Button className="w-fit rounded-full" size="sm" variant="outline">
          <Eye className="h-4 w-4" /> View Debts
        </Button>
      </DrawerTrigger>
      <DrawerContent className="bg-card text-card-foreground">
        <DrawerHeader className="mx-auto w-full max-w-2xl px-4 sm:px-6">
          <DrawerTitle>Debts</DrawerTitle>
          <DrawerDescription>
            View balances and record payments already made.
          </DrawerDescription>
        </DrawerHeader>
        {children}
        <DrawerFooter className="mx-auto w-full max-w-2xl px-4 sm:items-end sm:px-6">
          <DrawerClose asChild>
            <Button variant="outline">Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
