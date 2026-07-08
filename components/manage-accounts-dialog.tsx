"use client"

import * as React from "react"
import { useBudget } from "@/lib/budget-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Trash2 } from "lucide-react"

export function ManageAccountsDialog({ trigger }: { trigger: React.ReactNode }) {
  const { accounts, groups, addAccount, updateAccount, deleteAccount, updateGroup, accountBalance } =
    useBudget()
  const [open, setOpen] = React.useState(false)
  const [newNumber, setNewNumber] = React.useState("")
  const [newLabel, setNewLabel] = React.useState("")

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!newNumber.trim() && !newLabel.trim()) return
    addAccount(newNumber || "000", newLabel || "Untitled")
    setNewNumber("")
    setNewLabel("")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage accounts</DialogTitle>
          <DialogDescription>
            Match these to your paper budget. Edit the number and label of each category account,
            add new ones, or remove ones you don&apos;t use.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2 rounded-md border bg-muted/30 p-3">
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Groups
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {groups.map((g) => (
              <div key={g.number} className="flex items-center gap-2">
                <span className="w-9 shrink-0 font-mono text-xs text-muted-foreground">
                  {g.number}
                </span>
                <Input
                  value={g.label}
                  onChange={(e) => updateGroup(g.number, e.target.value)}
                  aria-label={`Group ${g.number} label`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="max-h-[40vh] space-y-2 overflow-y-auto pr-1">
          {accounts.map((a) => (
            <div key={a.id} className="flex items-end gap-2">
              <div className="grid w-20 shrink-0 gap-1">
                <Label className="text-xs text-muted-foreground">No.</Label>
                <Input
                  value={a.number}
                  onChange={(e) => updateAccount(a.id, { number: e.target.value })}
                  className="font-mono"
                />
              </div>
              <div className="grid flex-1 gap-1">
                <Label className="text-xs text-muted-foreground">Label</Label>
                <Input
                  value={a.label}
                  onChange={(e) => updateAccount(a.id, { label: e.target.value })}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete account ${a.number}`}
                onClick={() => {
                  if (
                    accountBalance(a.id) !== 0 &&
                    !window.confirm(
                      `Account ${a.number} still has activity. Deleting it will remove its ledger entries. Continue?`,
                    )
                  ) {
                    return
                  }
                  deleteAccount(a.id)
                }}
              >
                <Trash2 className="size-4 text-muted-foreground" />
              </Button>
            </div>
          ))}
          {accounts.length === 0 && (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No accounts yet. Add your first category below.
            </p>
          )}
        </div>

        <form onSubmit={handleAdd} className="flex items-end gap-2 border-t pt-4">
          <div className="grid w-20 shrink-0 gap-1">
            <Label htmlFor="new-number" className="text-xs text-muted-foreground">
              No.
            </Label>
            <Input
              id="new-number"
              placeholder="101"
              value={newNumber}
              onChange={(e) => setNewNumber(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="grid flex-1 gap-1">
            <Label htmlFor="new-label" className="text-xs text-muted-foreground">
              Label
            </Label>
            <Input
              id="new-label"
              placeholder="New category"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary">
            <Plus className="size-4" />
            Add
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
