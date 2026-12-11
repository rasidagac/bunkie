import { Card, CardFooter, CardHeader, CardTitle } from "@ui/card";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

import type { Group } from "@/types/groups";

export function GroupCards({ groups }: { groups: Group[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((group) => (
        <Link
          className="focus-visible:outline-ring rounded-xl focus-visible:outline-2"
          href={`/groups/${group.id}`}
          key={group.id}
        >
          <Card className="hover:border-ring/50 h-full transition-colors">
            <CardHeader>
              <CardTitle className="text-xl break-words">
                {group.name}
              </CardTitle>
            </CardHeader>
            <CardFooter className="justify-end gap-1 text-sm">
              View house <ChevronRight className="size-4" />
            </CardFooter>
          </Card>
        </Link>
      ))}
    </div>
  );
}
