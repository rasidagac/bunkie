import type { ReactNode } from "react";

import { Button } from "@ui/button";
import { House } from "lucide-react";
import Link from "next/link";

import { getOptionalUser } from "@/actions/auth/getCurrentUser";
import ThemeToggle from "@/components/common/theme-toggle";

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getOptionalUser();

  const headerButton = {
    href: user ? "/groups" : "/auth/login",
    label: user ? "My houses" : "Sign in",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-card text-card-foreground border-b">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            className="flex items-center gap-2 text-lg font-semibold"
            href="/"
          >
            <span className="bg-muted text-foreground grid size-9 place-items-center rounded-lg">
              <House aria-hidden="true" className="size-5" />
            </span>
            Bunkie
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild>
              <Link href={headerButton.href}>{headerButton.label}</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="grow">{children}</main>
      <footer className="bg-muted border-t px-4 py-5">
        <p className="text-muted-foreground text-center text-sm">
          &copy; {new Date().getFullYear()} Bunkie. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
