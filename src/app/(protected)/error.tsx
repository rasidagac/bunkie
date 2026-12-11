"use client";

import { Button } from "@ui/button";
import Link from "next/link";

export default function ProtectedError({ reset }: { reset: () => void }) {
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Could not load this page</h1>
      <div className="flex gap-2">
        <Button onClick={reset}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/groups">My houses</Link>
        </Button>
      </div>
    </section>
  );
}
