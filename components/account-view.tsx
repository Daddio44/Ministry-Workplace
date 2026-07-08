"use client"

import { useBudget } from "@/lib/budget-store"
import type { Account } from "@/lib/budget-types"
import { Button } from "@/components/ui/button"
import { EntryDialog } from "@/components/entry-dialog"
import { LedgerTable } from "@/components/ledger-table"
import { StatCard } from "@/components/surplus-view"
import { ArrowDownToLine, Minus } from "lucide-react"

export function AccountView({ account }: { account: Account }) {
  const { accountBalance, droppedTotal, spentTotal } = useBudget()

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Account {account.number}
          </p>
          <h1 className="text-2xl font-semibold">{account.label}</h1>
          <p className="mt-1 max-w-prose text-sm text-muted-foreground text-pretty">
            Money dropped in from Surplus, minus expenses spent from this account.
          </p>
        </div>
        <div className="flex gap-2">
          <EntryDialog
            type="drop"
            fixedAccountId={account.id}
            trigger={
              <Button>
                <ArrowDownToLine className="size-4" />
                Drop in
              </Button>
            }
          />
          <EntryDialog
            type="expense"
            fixedAccountId={account.id}
            trigger={
              <Button variant="outline">
                <Minus className="size-4" />
                Record expense
              </Button>
            }
          />
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Dropped in" value={droppedTotal(account.id)} tone="in" />
        <StatCard label="Spent" value={spentTotal(account.id)} tone="out" />
        <StatCard label="Balance" value={accountBalance(account.id)} tone="balance" emphasize />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Ledger</h2>
        <LedgerTable accountId={account.id} />
      </section>
    </div>
  )
}
