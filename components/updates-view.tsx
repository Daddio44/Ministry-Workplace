"use client"

import * as React from "react"
import { useBudget } from "@/lib/budget-store"
import { type Entry, groupNumberOf } from "@/lib/budget-types"
import { formatDate, formatMoney } from "@/lib/format"
import { cn } from "@/lib/utils"
import { StatCard } from "@/components/surplus-view"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export function UpdatesView({ onSelectAccount }: { onSelectAccount: (id: string) => void }) {
  const {
    accounts,
    groups,
    entries,
    surplusBalance,
    droppedTotal,
    spentTotal,
    accountBalance,
    groupBalance,
  } = useBudget()

  const totalIncome = entries
    .filter((e) => e.type === "income")
    .reduce((s, e) => s + e.amount, 0)
  const totalDropped = entries
    .filter((e) => e.type === "drop")
    .reduce((s, e) => s + e.amount, 0)
  const totalSpent = entries
    .filter((e) => e.type === "expense")
    .reduce((s, e) => s + e.amount, 0)
  const totalInAccounts = accounts.reduce((s, a) => s + accountBalance(a.id), 0)

  const accountName = (id: string) => {
    const a = accounts.find((x) => x.id === id)
    return a ? `${a.number} · ${a.label}` : "Surplus"
  }

  const recent = [...entries]
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1
      return b.createdAt - a.createdAt
    })
    .slice(0, 12)

  return (
    <div className="space-y-6">
      <header className="border-b pb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Summary
        </p>
        <h1 className="text-2xl font-semibold">Updates</h1>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground text-pretty">
          A summary of every account and all recent activity across your budget.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Income received" value={totalIncome} tone="in" />
        <StatCard label="Surplus balance" value={surplusBalance} tone="balance" />
        <StatCard label="Held in accounts" value={totalInAccounts} tone="balance" />
        <StatCard label="Total spent" value={totalSpent} tone="out" />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Accounts</h2>
        <div className="overflow-hidden rounded-md border">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/60">
                <TableHead className="w-20">No.</TableHead>
                <TableHead>Account</TableHead>
                <TableHead className="text-right">Dropped in</TableHead>
                <TableHead className="text-right">Spent</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.map((g) => {
                const groupAccounts = accounts.filter(
                  (a) => groupNumberOf(a.number) === g.number,
                )
                if (groupAccounts.length === 0) return null
                return (
                  <React.Fragment key={g.number}>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {g.number}
                      </TableCell>
                      <TableCell
                        colSpan={3}
                        className="text-xs font-semibold uppercase tracking-wide"
                      >
                        {g.label}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-mono text-sm font-semibold",
                          groupBalance(g.number) < 0 && "text-destructive",
                        )}
                      >
                        {formatMoney(groupBalance(g.number))}
                      </TableCell>
                    </TableRow>
                    {groupAccounts.map((a) => (
                      <TableRow
                        key={a.id}
                        className="cursor-pointer"
                        onClick={() => onSelectAccount(a.id)}
                      >
                        <TableCell className="pl-6 font-mono text-sm text-muted-foreground">
                          {a.number}
                        </TableCell>
                        <TableCell className="font-medium">{a.label}</TableCell>
                        <TableCell className="text-right font-mono text-sm text-primary">
                          {formatMoney(droppedTotal(a.id))}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm text-destructive">
                          {formatMoney(spentTotal(a.id))}
                        </TableCell>
                        <TableCell
                          className={cn(
                            "text-right font-mono text-sm font-medium",
                            accountBalance(a.id) < 0 && "text-destructive",
                          )}
                        >
                          {formatMoney(accountBalance(a.id))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </React.Fragment>
                )
              })}
              {accounts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                    No accounts yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2} className="font-medium">
                  Totals
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  {formatMoney(totalDropped)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  {formatMoney(totalSpent)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-semibold">
                  {formatMoney(totalInAccounts)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Recent activity</h2>
        {recent.length === 0 ? (
          <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
            No activity yet.
          </div>
        ) : (
          <ul className="divide-y rounded-md border">
            {recent.map((e) => (
              <ActivityRow key={e.id} entry={e} accountName={accountName} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function ActivityRow({
  entry,
  accountName,
}: {
  entry: Entry
  accountName: (id: string) => string
}) {
  const isIn = entry.type === "income"
  const label =
    entry.type === "income"
      ? "Income to Surplus"
      : entry.type === "drop"
        ? `Drop into ${accountName(entry.accountId)}`
        : `Expense from ${accountName(entry.accountId)}`

  return (
    <li className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <p className="truncate font-medium leading-tight">{entry.note || label}</p>
        <p className="truncate text-xs text-muted-foreground">
          {label} · {formatDate(entry.date)}
        </p>
      </div>
      <span
        className={cn(
          "shrink-0 font-mono text-sm font-medium tabular-nums",
          isIn ? "text-primary" : entry.type === "expense" ? "text-destructive" : "text-foreground",
        )}
      >
        {entry.type === "expense" ? "−" : entry.type === "income" ? "+" : ""}
        {formatMoney(entry.amount)}
      </span>
    </li>
  )
}
