"use client"

import * as React from "react"
import { useBudget } from "@/lib/budget-store"
import { SURPLUS_ID, type EntryType } from "@/lib/budget-types"
import { formatMoney } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { groupNumberOf } from "@/lib/budget-types"

const COPY: Record<EntryType, { title: string; verb: string; desc: string }> = {
  income: {
    title: "Record income",
    verb: "Add to Surplus",
    desc: "Money entering your budget lands in the Surplus account first.",
  },
  drop: {
    title: "Drop into account",
    verb: "Drop",
    desc: "Move a budgeted amount from Surplus into a category account.",
  },
  expense: {
    title: "Record expense",
    verb: "Record expense",
    desc: "Money spent out of this account. Its balance goes down.",
  },
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function EntryDialog({
  type,
  fixedAccountId,
  trigger,
}: {
  type: EntryType
  /** For drop/expense: the category account involved. For drop it can be preselected. */
  fixedAccountId?: string
  trigger: React.ReactNode
}) {
  const { accounts, groups, surplusBalance, accountBalance, addEntry } = useBudget()
  const [open, setOpen] = React.useState(false)
  const [amount, setAmount] = React.useState("")
  const [date, setDate] = React.useState(todayISO())
  const [note, setNote] = React.useState("")
  const [accountId, setAccountId] = React.useState(fixedAccountId ?? accounts[0]?.id ?? "")
  const [error, setError] = React.useState<string | null>(null)

  const copy = COPY[type]
  const lockAccount = type === "expense" || (type === "drop" && !!fixedAccountId)

  // Reset the form each time the dialog opens.
  React.useEffect(() => {
    if (open) {
      setAmount("")
      setDate(todayISO())
      setNote("")
      setAccountId(fixedAccountId ?? accounts[0]?.id ?? "")
      setError(null)
    }
  }, [open, fixedAccountId, accounts])

  const numericAmount = Number.parseFloat(amount)
  const available =
    type === "drop" ? surplusBalance : type === "expense" ? accountBalance(accountId) : null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter an amount greater than zero.")
      return
    }
    if ((type === "drop" || type === "expense") && !accountId) {
      setError("Choose an account.")
      return
    }
    addEntry({
      type,
      amount: numericAmount,
      accountId: type === "income" ? SURPLUS_ID : accountId,
      date,
      note,
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.desc}</DialogDescription>
        </DialogHeader>

        <form id="entry-form" onSubmit={handleSubmit} className="grid gap-4">
          {type === "drop" && !lockAccount && (
            <div className="grid gap-2">
              <Label htmlFor="entry-account">Destination account</Label>
              <Select value={accountId} onValueChange={(v) => setAccountId(v ?? "")}>
                <SelectTrigger id="entry-account" className="w-full">
                  <SelectValue placeholder="Select an account">
                    {(v: string) => {
                      const a = accounts.find((x) => x.id === v)
                      return a ? `${a.number} · ${a.label}` : null
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {groups.map((g) => {
                    const groupAccounts = accounts.filter(
                      (a) => groupNumberOf(a.number) === g.number,
                    )
                    if (groupAccounts.length === 0) return null
                    return (
                      <SelectGroup key={g.number}>
                        <SelectGroupLabel>
                          {g.number} · {g.label}
                        </SelectGroupLabel>
                        {groupAccounts.map((a) => (
                          <SelectItem key={a.id} value={a.id}>
                            {a.number} · {a.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="entry-amount">Amount</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-muted-foreground">
                $
              </span>
              <Input
                id="entry-amount"
                inputMode="decimal"
                autoFocus
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-7 font-mono"
              />
            </div>
            {available !== null && (
              <p className="text-xs text-muted-foreground">
                Available: <span className="font-mono">{formatMoney(available)}</span>
                {type === "drop" ? " in Surplus" : " in this account"}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="entry-date">Date</Label>
            <Input
              id="entry-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="entry-note">Note</Label>
            <Input
              id="entry-note"
              placeholder={type === "income" ? "e.g. Paycheck" : "e.g. what it was for"}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </form>

        <DialogFooter>
          <Button type="submit" form="entry-form">
            {copy.verb}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
