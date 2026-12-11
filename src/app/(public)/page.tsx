import { Button } from "@ui/button";
import { ArrowRight, House, Receipt, Users } from "lucide-react";
import Link from "next/link";

import { getOptionalUser } from "@/actions/auth/getCurrentUser";

export default async function Home() {
  const user = await getOptionalUser();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <section className="bg-card space-y-6 rounded-3xl border px-6 py-12 sm:px-12 sm:py-16">
        <House aria-hidden="true" className="text-primary size-10" />
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
          Split expenses with your housemates.
        </h1>
        <p className="text-muted-foreground max-w-lg text-lg">
          Track who paid for groceries, bills, and everything else you share.
          Bunkie keeps the running balance for each house.
        </p>
        <Button asChild size="lg">
          <Link href={user ? "/groups" : "/auth/sign-up"}>
            {user ? "Open my houses" : "Create an account"} <ArrowRight />
          </Link>
        </Button>
      </section>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border p-5">
          <Users aria-hidden="true" className="text-primary mb-2 size-5" />
          <h2 className="font-semibold">Bring your house together</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Create a house and share its invite code with your housemates.
          </p>
        </section>
        <section className="rounded-2xl border p-5">
          <Receipt aria-hidden="true" className="text-primary mb-2 size-5" />
          <h2 className="font-semibold">Keep a record of what you paid</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Preview everyone’s share and record payments as you settle up.
          </p>
        </section>
      </div>
    </div>
  );
}
