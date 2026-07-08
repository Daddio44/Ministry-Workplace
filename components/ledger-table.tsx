"use client"

import * as React from "react"
import { useBudget } from "@/lib/budget-store"
import { SURPLUS_ID, type Entry } from "@/lib/budget-types"
import { formatDate, formatMoney } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

/** Signed effect of an entry on the given account's running balance. */
function signedFor(entry: Entry, accountId: string): number {
  if (accountId === SURPLUS_ID) {
    return entry.type === "income" ? entry.amount : -entry.amount
  }
  return entry.type === "drop" ? entry.amount : -entry.amount
}

function labelFor(entry: Entry, accountId: string): string {
  if (accountId === SURPLUS_ID) {
    return entry.type === "income" ? "Income" : "Drop out"
  }
  return entry.type === "drop" ? "Drop in" : "Expense"
}

export function LedgerTable({ accountId }: { accountId: string }) {
  const { entriesForAccount, deleteEntry } = useBudget()
  const rows = entriesForAccount(accountId) // newest first

  // Compute running balance per entry (process chronologically).
  const balances = React.useMemo(() => {
    const chron = [...rows].reverse()
    const map = new Map<string, number>()
    let bal = 0
    for (const e of chron) {
      bal += signedFor(e, accountId)
      map.set(e.id, bal)
    }
    return map
  }, [rows, accountId])

  if (rows.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">
          No activity yet. Entries you add will appear here as a running ledger.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-md border">
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/60">
            <TableHead className="w-28">Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="text-right">In</TableHead>
            <TableHead className="text-right">Out</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((e) => {
            const signed = signedFor(e, accountId)
            const isIn = signed > 0
            return (
              <TableRow key={e.id} className="group">
                <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                  {formatDate(e.date)}
                </TableCell>
                <TableCell>
                  <div className="font-medium leading-tight">
                    {e.note || labelFor(e, accountId)}
                  </div>
                  <div className="text-xs text-muted-foreground">{labelFor(e, accountId)}</div>
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-primary">
                  {isIn ? formatMoney(Math.abs(signed)) : ""}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-destructive">
                  {!isIn ? formatMoney(Math.abs(signed)) : ""}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right font-mono text-sm font-medium",
                    (balances.get(e.id) ?? 0) < 0 && "text-destructive",
                  )}
                >
                  {formatMoney(balances.get(e.id) ?? 0)}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete entry"
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => deleteEntry(e.id)}
                  >
                    <Trash2 className="size-4 text-muted-foreground" />
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
