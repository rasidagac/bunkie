import type { Metadata } from "next";

import { Badge } from "@ui/badge";
import { Button } from "@ui/button";
import { Card, CardContent, CardHeader } from "@ui/card";
import { Input } from "@ui/input";
import { Label } from "@ui/label";
import { House, Plus, ReceiptText } from "lucide-react";

import ThemeToggle from "@/components/common/theme-toggle";

export const metadata: Metadata = {
  description: "Bunkie’s foundations and shared-expense components.",
  title: "Design system · Bunkie",
};

const colors = [
  { className: "bg-background", name: "Background", use: "Page canvas" },
  { className: "bg-card", name: "Card", use: "Content surface" },
  { className: "bg-muted", name: "Muted", use: "Quiet surface" },
  { className: "bg-foreground", name: "Foreground", use: "Default text" },
  { className: "bg-border", name: "Border", use: "Dividers and edges" },
  { className: "bg-primary", name: "Primary", use: "Main action" },
  { className: "bg-secondary", name: "Secondary", use: "Supporting action" },
  { className: "bg-destructive", name: "Destructive", use: "Removal action" },
];

const statuses = [
  { label: "Settled", variant: "success" },
  { label: "Payment due", variant: "warning" },
  { label: "Awaiting review", variant: "info" },
] as const;

const typeSamples = [
  {
    className: "text-4xl font-semibold tracking-tight",
    name: "Display · 4xl",
    text: "Household expenses",
  },
  {
    className: "text-2xl font-semibold tracking-tight",
    name: "Section · 2xl",
    text: "Latest expenses",
  },
  {
    className: "text-base",
    name: "Body · base",
    text: "Three housemates split the bill equally.",
  },
  {
    className: "text-sm text-muted-foreground",
    name: "Detail · sm",
    text: "Paid by Maya on May 18",
  },
];

const spacing = [
  { className: "w-2", name: "2 · 8 px" },
  { className: "w-4", name: "4 · 16 px" },
  { className: "w-6", name: "6 · 24 px" },
  { className: "w-8", name: "8 · 32 px" },
];

const radii = [
  { className: "rounded-md", name: "md · controls" },
  { className: "rounded-xl", name: "xl · cards" },
];

export default function DesignSystemPage() {
  return (
    <main className="bg-background text-foreground min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3 font-semibold tracking-tight">
            <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-md">
              <House aria-hidden="true" className="size-4" />
            </span>
            Bunkie
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:space-y-16 sm:px-8 sm:py-12">
        <div className="border-primary/25 bg-muted overflow-hidden rounded-xl border">
          <div className="border-primary grid gap-8 border-l-4 p-6 sm:p-10 md:grid-cols-[1fr_auto] md:items-end">
            <div className="space-y-3">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Design system
              </h1>
              <p className="max-w-lg text-base leading-relaxed">
                A reference for building Bunkie’s shared household and expense
                screens.
              </p>
            </div>
            <nav aria-label="On this page" className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <a href="#foundations">Foundations</a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href="#components">Components</a>
              </Button>
            </nav>
          </div>
        </div>

        <section aria-labelledby="foundations" className="space-y-4">
          <h2
            className="text-2xl font-semibold tracking-tight"
            id="foundations"
          >
            Foundations
          </h2>
          <Card className="shadow-none">
            <CardHeader>
              <h3 className="text-lg font-semibold">Semantic colors</h3>
            </CardHeader>
            <CardContent>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {colors.map(({ className, name, use }) => (
                  <li className="overflow-hidden rounded-md border" key={name}>
                    <div
                      aria-hidden="true"
                      className={`h-12 border-b sm:h-16 ${className}`}
                    />
                    <div className="space-y-0.5 p-3">
                      <p className="text-sm font-medium">{name}</p>
                      <p className="text-xs">{use}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
            <Card className="shadow-none">
              <CardHeader>
                <h3 className="text-lg font-semibold">Typography</h3>
              </CardHeader>
              <CardContent>
                <dl className="divide-y">
                  {typeSamples.map(({ className, name, text }) => (
                    <div
                      className="space-y-1 py-3 first:pt-0 last:pb-0"
                      key={name}
                    >
                      <dt className="font-mono text-xs">{name}</dt>
                      <dd className={className}>{text}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>

            <Card className="shadow-none">
              <CardHeader>
                <h3 className="text-lg font-semibold">Spacing and radius</h3>
              </CardHeader>
              <CardContent className="space-y-5">
                <ul
                  aria-label="Spacing examples"
                  className="grid grid-cols-2 gap-3"
                >
                  {spacing.map(({ className, name }) => (
                    <li
                      className="bg-muted flex min-h-12 items-center gap-3 rounded-md p-2"
                      key={name}
                    >
                      <span
                        aria-hidden="true"
                        className={`bg-primary h-2 shrink-0 rounded-full ${className}`}
                      />
                      <span className="font-mono text-xs">{name}</span>
                    </li>
                  ))}
                </ul>
                <ul
                  aria-label="Radius examples"
                  className="grid grid-cols-2 gap-3"
                >
                  {radii.map(({ className, name }) => (
                    <li className="space-y-2" key={name}>
                      <div
                        aria-hidden="true"
                        className={`border-primary/40 bg-primary/10 h-14 border ${className}`}
                      />
                      <p className="font-mono text-xs">{name}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        <section aria-labelledby="components" className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight" id="components">
            Components
          </h2>
          <div className="grid items-start gap-4 md:grid-cols-[3fr_2fr]">
            <Card className="shadow-none">
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">Buttons</h3>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button">
                      <Plus aria-hidden="true" />
                      Add expense
                    </Button>
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                    <Button type="button" variant="destructive">
                      Delete expense
                    </Button>
                    <Button disabled type="button" variant="secondary">
                      Save changes
                    </Button>
                  </div>
                </div>
                <div className="space-y-3 border-t pt-5">
                  <h3 className="text-lg font-semibold">Expense field</h3>
                  <div className="max-w-sm space-y-2">
                    <Label htmlFor="expense-name">Expense name</Label>
                    <Input
                      aria-describedby="expense-name-help"
                      defaultValue="Electricity bill"
                      id="expense-name"
                      type="text"
                    />
                    <p className="text-sm" id="expense-name-help">
                      Use a name your housemates will recognize.
                    </p>
                  </div>
                </div>
                <div className="space-y-3 border-t pt-5">
                  <h3 className="text-lg font-semibold">Status labels</h3>
                  <ul className="flex flex-wrap gap-2">
                    {statuses.map(({ label, variant }) => (
                      <li key={label}>
                        <Badge variant={variant}>{label}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden shadow-none">
              <CardHeader className="bg-muted border-b">
                <div className="flex items-center gap-3">
                  <span className="bg-primary/15 grid size-9 shrink-0 place-items-center rounded-md">
                    <ReceiptText aria-hidden="true" className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">
                      Shared expense
                    </h3>
                    <p className="text-sm">Maple House</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold">Electricity bill</h4>
                    <p className="text-sm">Paid by Maya on May 18</p>
                  </div>
                  <Badge variant="warning">Payment due</Badge>
                </div>
                <dl className="divide-y rounded-md border px-3 text-sm">
                  <div className="flex justify-between gap-3 py-3">
                    <dt>Total paid</dt>
                    <dd className="font-medium tabular-nums">$84.00</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-3">
                    <dt>Split between</dt>
                    <dd>3 housemates</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-3 font-semibold">
                    <dt>Your share</dt>
                    <dd className="tabular-nums">$28.00</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </main>
  );
}
