import type { Metadata } from "next";
import { ArrowUpRight, Plus, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import { ThemeSwitcher } from "@/components/shared/theme-switcher";

export const metadata: Metadata = {
  title: "Design System",
};

export default function DesignSystemPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl space-y-8 px-8 py-10">
        <header className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-xl font-bold text-primary-foreground">
                f.
              </div>

              <h1 className="text-3xl font-semibold tracking-tight">
                Finora Design System
              </h1>
            </div>

            <p className="text-sm text-muted-foreground">
              UI foundation and component playground.
            </p>
          </div>

          <ThemeSwitcher />
        </header>

        <Separator />

        {/* Financial card */}
        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardDescription>Total Balance</CardDescription>

                <Wallet className="size-5 text-muted-foreground" />
              </div>

              <CardTitle className="text-3xl tabular-nums">
                $284,560.00
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="flex items-center gap-2">
                <Badge className="border-transparent bg-success text-success-foreground">
                  <ArrowUpRight className="size-3" />
                  8.2%
                </Badge>

                <span className="text-xs text-muted-foreground">
                  vs. previous month
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Transaction Status</CardTitle>

              <CardDescription>
                Semantic financial status colors.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-wrap gap-2">
              <Badge className="border-transparent bg-success text-success-foreground">
                Completed
              </Badge>

              <Badge className="border-transparent bg-warning text-warning-foreground">
                Pending
              </Badge>

              <Badge className="border-transparent bg-info text-info-foreground">
                Under Review
              </Badge>

              <Badge variant="destructive">
                Failed
              </Badge>
            </CardContent>
          </Card>
        </section>

        {/* Buttons */}
        <Card>
          <CardHeader>
            <CardTitle>Buttons</CardTitle>

            <CardDescription>
              Standard interaction variants.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-wrap gap-3">
            <Button>
              <Plus className="size-4" />
              Primary Action
            </Button>

            <Button variant="secondary">
              Secondary
            </Button>

            <Button variant="outline">
              Outline
            </Button>

            <Button variant="ghost">
              Ghost
            </Button>

            <Button variant="destructive">
              Destructive
            </Button>

            <Button disabled>
              Disabled
            </Button>
          </CardContent>
        </Card>

        {/* Form controls */}
        <Card>
          <CardHeader>
            <CardTitle>Form Controls</CardTitle>

            <CardDescription>
              Default input and validation appearance.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="reference">
                Reference Number
              </Label>

              <Input
                id="reference"
                placeholder="TXN-1024"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">
                Transaction Amount
              </Label>

              <Input
                id="amount"
                inputMode="decimal"
                placeholder="0.00"
                aria-invalid="true"
                aria-describedby="amount-error"
              />

              <p
                id="amount-error"
                className="text-xs text-destructive"
              >
                Please enter a valid amount.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="account">
                Account
              </Label>

              <Input
                id="account"
                defaultValue="Business Account"
                disabled
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}