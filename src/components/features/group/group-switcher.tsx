"use client";

import { Button } from "@ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Group } from "@/types/groups";

export function GroupSwitcher({ groups }: { groups: Group[] }) {
  const pathname = usePathname();
  const match = groups.find(
    ({ id }) =>
      pathname === `/groups/${id}` || pathname.startsWith(`/groups/${id}/`),
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="max-w-48" variant="outline">
          <span className="truncate">{match?.name ?? "My houses"}</span>
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="max-h-80 min-w-48 overflow-auto"
      >
        <DropdownMenuItem asChild>
          <Link href="/groups">All houses</Link>
        </DropdownMenuItem>
        {groups.length > 0 && <DropdownMenuSeparator />}
        {groups.map((group) => (
          <DropdownMenuItem asChild key={group.id}>
            <Link
              aria-current={match?.id === group.id ? "page" : undefined}
              href={`/groups/${group.id}`}
            >
              {group.name}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
