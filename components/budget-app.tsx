"use client"

import * as React from "react"
import { useBudget } from "@/lib/budget-store"
import { SURPLUS_ID, groupNumberOf } from "@/lib/budget-types"
import { formatMoney } from "@/lib/format"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ManageAccountsDialog } from "@/components/manage-accounts-dialog"
import { SurplusView } from "@/components/surplus-view"
import { AccountView } from "@/components/account-view"
import { UpdatesView } from "@/components/updates-view"
import { LayoutList, Settings2, Wallet, MoreVertical, RotateCcw } from "lucide-react"

type ViewId = "surplus" | "updates" | (string & {})

export function BudgetApp() {
  const { accounts, groups, surplusBalance, accountBalance, groupBalance, ready, resetAll } =
    useBudget()
  const [view, setView] = React.useState<ViewId>("surplus")

  // If the selected account gets deleted, fall back to Surplus.
  React.useEffect(() => {
    if (view === "surplus" || view === "updates") return
    if (!accounts.some((a) => a.id === view)) setView("surplus")
  }, [accounts, view])

  const selectedAccount = accounts.find((a) => a.id === view)

  const navItems = [
    { id: "surplus" as const, label: "Surplus", hint: "000" },
    ...accounts.map((a) => ({ id: a.id, label: a.label, hint: a.number })),
    { id: "updates" as const, label: "Updates", hint: "" },
  ]

  function balanceFor(id: string): number | null {
    if (id === "surplus") return surplusBalance
    if (id === "updates") return null
    return accountBalance(id)
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Wallet className="size-5" />
          </span>
          <div>
            <h1 className="text-base font-semibold leading-none">Paper Budget</h1>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Surplus · 101&ndash;401 · Updates
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ManageAccountsDialog
            trigger={
              <Button variant="outline" size="sm">
                <Settings2 className="size-4" />
                <span className="hidden sm:inline">Manage accounts</span>
              </Button>
            }
          />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" aria-label="More options">
                  <MoreVertical className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  if (
                    window.confirm(
                      "Reset the whole budget? This clears all entries and restores the default accounts.",
                    )
                  ) {
                    resetAll()
                    setView("surplus")
                  }
                }}
              >
                <RotateCcw className="size-4" />
                Reset budget
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Mobile view switcher */}
      <div className="border-b p-3 md:hidden">
        <Select value={view} onValueChange={(v) => v && setView(v as ViewId)}>
          <SelectTrigger className="w-full">
            <SelectValue>
              {(v: string) => {
                const item = navItems.find((i) => i.id === v)
                if (!item) return null
                return item.hint ? `${item.hint} · ${item.label}` : item.label
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {navItems.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.hint ? `${item.hint} · ${item.label}` : item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <nav className="hidden w-60 shrink-0 border-r p-3 md:block">
          <NavButton
            active={view === "surplus"}
            onClick={() => setView("surplus")}
            hint="000"
            label="Surplus"
            balance={surplusBalance}
            icon={<Wallet className="size-4" />}
          />
          <Separator className="my-3" />
          <p className="px-2 pb-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Operating account
          </p>
          <div className="space-y-3">
            {groups.map((g) => {
              const groupAccounts = accounts.filter(
                (a) => groupNumberOf(a.number) === g.number,
              )
              if (groupAccounts.length === 0) return null
              return (
                <div key={g.number} className="space-y-0.5">
                  <div className="flex items-center justify-between gap-2 px-2 pb-0.5">
                    <span className="flex items-center gap-2 truncate text-xs font-semibold uppercase tracking-wide text-foreground/70">
                      <span className="font-mono text-muted-foreground">{g.number}</span>
                      {g.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {formatMoney(groupBalance(g.number))}
                    </span>
                  </div>
                  {groupAccounts.map((a) => (
                    <NavButton
                      key={a.id}
                      active={view === a.id}
                      onClick={() => setView(a.id)}
                      hint={a.number}
                      label={a.label}
                      balance={accountBalance(a.id)}
                    />
                  ))}
                </div>
              )
            })}
            {accounts.length === 0 && (
              <p className="px-2 py-2 text-xs text-muted-foreground">
                No accounts. Use Manage accounts to add some.
              </p>
            )}
          </div>
          <Separator className="my-3" />
          <NavButton
            active={view === "updates"}
            onClick={() => setView("updates")}
            hint=""
            label="Updates"
            balance={null}
            icon={<LayoutList className="size-4" />}
          />
        </nav>

        <main className="flex-1 p-4 sm:p-6" aria-live="polite">
          {!ready ? (
            <p className="text-sm text-muted-foreground">Loading your budget…</p>
          ) : view === "surplus" ? (
            <SurplusView />
          ) : view === "updates" ? (
            <UpdatesView onSelectAccount={(id) => setView(id)} />
          ) : selectedAccount ? (
            <AccountView account={selectedAccount} />
          ) : null}
        </main>
      </div>
    </div>
  )

  function NavButton({
    active,
    onClick,
    hint,
    label,
    balance,
    icon,
  }: {
    active: boolean
    onClick: () => void
    hint: string
    label: string
    balance: number | null
    icon?: React.ReactNode
  }) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors",
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "hover:bg-muted",
        )}
      >
        {icon ? (
          <span className="text-muted-foreground">{icon}</span>
        ) : (
          <span className="w-8 shrink-0 font-mono text-xs text-muted-foreground">{hint}</span>
        )}
        <span className="flex-1 truncate font-medium">{label}</span>
        {balance !== null && (
          <span
            className={cn(
              "font-mono text-xs tabular-nums",
              balance < 0 ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {formatMoney(balance)}
          </span>
        )}
      </button>
    )
  }
}

export { SURPLUS_ID }
