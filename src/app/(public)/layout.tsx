import type { ReactNode } from "react";

import { Button } from "@ui/button";
import Link from "next/link";

import { getOptionalUser } from "@/actions/auth/getCurrentUser";
import ThemeToggle from "@/components/common/theme-toggle";

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getOptionalUser();

  return (
    <>
      <header className="flex h-16 items-center justify-between border-b px-4 sm:px-8">
        <Link className="text-lg font-bold" href="/">
          Bunkie
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button asChild variant="outline">
            <Link href={user ? "/groups" : "/auth/login"}>
              {user ? "My houses" : "Sign in"}
            </Link>
          </Button>
        </div>
      </header>
      <main className="grid place-items-center px-4 py-16">{children}</main>
    </>
  );
}
