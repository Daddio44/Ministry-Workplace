"use client"

import { useBudget } from "@/lib/budget-store"
import { SURPLUS_ID } from "@/lib/budget-types"
import { formatMoney } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { EntryDialog } from "@/components/entry-dialog"
import { LedgerTable } from "@/components/ledger-table"
import { ArrowDownToLine, Plus } from "lucide-react"

export function SurplusView() {
  const { surplusBalance, entries } = useBudget()
  const income = entries
    .filter((e) => e.type === "income")
    .reduce((s, e) => s + e.amount, 0)
  const dropped = entries
    .filter((e) => e.type === "drop")
    .reduce((s, e) => s + e.amount, 0)

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Account 000
          </p>
          <h1 className="text-2xl font-semibold">Surplus</h1>
          <p className="mt-1 max-w-prose text-sm text-muted-foreground text-pretty">
            All income is dropped here first, then distributed into your category accounts.
          </p>
        </div>
        <div className="flex gap-2">
          <EntryDialog
            type="income"
            trigger={
              <Button>
                <Plus className="size-4" />
                Record income
              </Button>
            }
          />
          <EntryDialog
            type="drop"
            trigger={
              <Button variant="outline">
                <ArrowDownToLine className="size-4" />
                Drop into account
              </Button>
            }
          />
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total income" value={income} tone="in" />
        <StatCard label="Dropped into accounts" value={dropped} tone="out" />
        <StatCard label="Surplus balance" value={surplusBalance} tone="balance" emphasize />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Ledger</h2>
        <LedgerTable accountId={SURPLUS_ID} />
      </section>
    </div>
  )
}

export function StatCard({
  label,
  value,
  tone,
  emphasize,
}: {
  label: string
  value: number
  tone: "in" | "out" | "balance"
  emphasize?: boolean
}) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-4",
        emphasize && "border-primary/40 bg-primary/5",
      )}
    >
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 font-mono text-2xl font-semibold tabular-nums",
          tone === "in" && "text-primary",
          tone === "out" && "text-destructive",
          tone === "balance" && value < 0 && "text-destructive",
        )}
      >
        {formatMoney(value)}
      </p>
    </div>
  )
}
