import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
} from "@ui/breadcrumb";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getById } from "@/actions/groups/getById";
import { getMembers } from "@/actions/groups/getMembers";
import { CreatePage } from "@/components/expense/create-page";
import { BreadcrumbWrapper } from "@/components/layout";

export default async function CreateExpensePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const group = await getById(id);
  if (!group) notFound();

  return (
    <div className="space-y-4">
      <BreadcrumbWrapper>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href={`/groups/${id}`}>{group.name}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbWrapper>
      <h1 className="text-xl font-semibold">Create expense</h1>
      <CreatePage groupId={id} participants={await getMembers(id)} />
    </div>
  );
}
