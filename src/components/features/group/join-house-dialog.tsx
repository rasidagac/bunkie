"use client";

import { Button } from "@ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@ui/dialog";
import { Users } from "lucide-react";

import { HouseForm } from "./house-form";

export function JoinHouseDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="rounded-full" size="sm" variant="outline">
          <Users /> Join
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm rounded-md">
        <DialogHeader>
          <DialogTitle>Join a house</DialogTitle>
          <DialogDescription>
            Enter the invite code shared by your housemate.
          </DialogDescription>
        </DialogHeader>
        <HouseForm mode="join" />
      </DialogContent>
    </Dialog>
  );
}
