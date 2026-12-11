import { Button } from "@ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@ui/card";
import { ArrowRight, House, ReceiptText, Wallet } from "lucide-react";
import Link from "next/link";

import { getOptionalUser } from "@/actions/auth/getCurrentUser";

const features = [
  {
    description: "Create a house or join one with a house code.",
    icon: House,
    title: "My Groups",
  },
  {
    description: "Add an expense and see who paid and how much.",
    icon: ReceiptText,
    title: "Latest Expenses",
  },
  {
    description: "View your current debts in this house.",
    icon: Wallet,
    title: "View Debts",
  },
];

export default async function Home() {
  const user = await getOptionalUser();
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-12">
      <section className="border-border bg-accent text-accent-foreground rounded-xl border px-6 py-10 sm:px-10 sm:py-16">
        <h1 className="max-w-xl text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
          Split expenses with your housemates.
        </h1>
        <Button asChild className="mt-7" size="lg">
          <Link href={user ? "/groups" : "/auth/sign-up"}>
            {user ? "Open my houses" : "Create an account"}{" "}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </section>
      <ul className="grid gap-3">
        {features.map(({ description, icon: Icon, title }) => (
          <li key={title}>
            <Card>
              <CardHeader className="flex-row items-start gap-4 space-y-0 p-4 sm:p-5">
                <div className="bg-muted text-foreground grid size-10 shrink-0 place-items-center rounded-lg">
                  <Icon aria-hidden="true" className="size-5" />
                </div>
                <div className="space-y-1.5">
                  <CardTitle className="leading-snug">{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
