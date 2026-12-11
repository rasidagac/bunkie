"use client";

import type { ButtonProps } from "@ui/button";

import { Button } from "@ui/button";
import { Copy } from "lucide-react";
import { toast } from "sonner";

interface CopyToClipboardProps extends ButtonProps {
  label: string;
  textToCopy: string;
}

export default function CopyToClipboard({
  label,
  textToCopy,
  ...props
}: CopyToClipboardProps) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(textToCopy);
      toast.success("Invite code copied");
    } catch {
      toast.error("Could not copy the invite code.");
    }
  }

  return (
    <Button {...props} onClick={copy}>
      <Copy /> {label}
    </Button>
  );
}
