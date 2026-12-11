import { Button } from "@ui/button";
import { Separator } from "@ui/separator";
import { Plus } from "lucide-react";
import Link from "next/link";

import { getUserGroups } from "@/actions/groups/getUserGroups";
import { GroupCards } from "@/components/features/group/group-cards";
import { JoinHouseDialog } from "@/components/features/group/join-house-dialog";

export default async function DashboardPage() {
  const groups = await getUserGroups();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Groups</h1>
        <div className="flex items-center gap-2">
          <Button asChild className="rounded-full" size="sm" variant="outline">
            <Link href="/groups/create">
              <Plus /> Create
            </Link>
          </Button>
          <Separator className="h-4" orientation="vertical" />
          <JoinHouseDialog />
        </div>
      </div>
      <Separator className="my-2 w-1/3" />
      {groups.length ? (
        <GroupCards groups={groups} />
      ) : (
        <p className="rounded-lg border-2 border-dashed p-6 text-center text-sm">
          Create a house or join with an invite code to get started.
        </p>
      )}
    </div>
  );
}
