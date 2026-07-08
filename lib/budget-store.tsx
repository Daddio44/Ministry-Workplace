"use client"

import * as React from "react"
import {
  type Account,
  type BudgetState,
  type Entry,
  type EntryType,
  type Group,
  SURPLUS_ID,
  groupNumberOf,
} from "@/lib/budget-types"

const STORAGE_KEY = "paper-budget:v2"

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

/** Starting Surplus balance from the paper budget. */
const OPENING_SURPLUS = 1170

function defaultState(): BudgetState {
  const now = Date.now()
  const groups: Group[] = [
    { number: "100", label: "Giving" },
    { number: "200", label: "Needs" },
    { number: "300", label: "Wants" },
    { number: "400", label: "Savings" },
  ]
  const seed: Array<[string, string]> = [
    ["101", "Tithes & Missions"],
    ["201", "Rent"],
    ["202", "Car"],
    ["203", "Utilities"],
    ["204", "Health & Insurance"],
    ["205", "Gas"],
    ["206", "Debt"],
    ["207", "Groceries"],
    ["208", "Personal Care"],
    ["209", "Misc."],
    ["301", "Eat Out"],
    ["302", "Entertainment & Phone"],
    ["303", "New Clothes"],
    ["304", "Christmas"],
    ["305", "Misc. Allowance"],
    ["401", "Savings 1"],
  ]
  const accounts: Account[] = seed.map(([number, label], i) => ({
    id: uid(),
    number,
    label,
    createdAt: now + i,
  }))
  const entries: Entry[] =
    OPENING_SURPLUS > 0
      ? [
          {
            id: uid(),
            type: "income" as const,
            amount: OPENING_SURPLUS,
            accountId: SURPLUS_ID,
            date: today(),
            note: "Opening balance",
            createdAt: now,
          },
        ]
      : []
  return { groups, accounts, entries }
}

function loadState(): BudgetState {
  if (typeof window === "undefined") return defaultState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as BudgetState
    if (!parsed.accounts || !parsed.entries) return defaultState()
    // Backfill groups for states saved before groups existed.
    if (!parsed.groups) parsed.groups = defaultState().groups
    return parsed
  } catch {
    return defaultState()
  }
}

export interface AddEntryInput {
  type: EntryType
  amount: number
  accountId: string
  date: string
  note: string
}

interface BudgetContextValue extends BudgetState {
  ready: boolean
  surplusBalance: number
  accountBalance: (accountId: string) => number
  droppedTotal: (accountId: string) => number
  spentTotal: (accountId: string) => number
  entriesForAccount: (accountId: string) => Entry[]
  addEntry: (input: AddEntryInput) => void
  deleteEntry: (id: string) => void
  addAccount: (number: string, label: string) => void
  updateAccount: (id: string, patch: Partial<Pick<Account, "number" | "label">>) => void
  deleteAccount: (id: string) => void
  updateGroup: (number: string, label: string) => void
  groupBalance: (groupNumber: string) => number
  resetAll: () => void
}

const BudgetContext = React.createContext<BudgetContextValue | null>(null)

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<BudgetState>(() => defaultState())
  const [ready, setReady] = React.useState(false)

  // Load from localStorage on mount (client only).
  React.useEffect(() => {
    setState(loadState())
    setReady(true)
  }, [])

  // Persist whenever state changes (after initial load).
  React.useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore write errors (e.g. storage full / private mode)
    }
  }, [state, ready])

  const surplusBalance = React.useMemo(() => {
    return state.entries.reduce((sum, e) => {
      if (e.type === "income") return sum + e.amount
      if (e.type === "drop") return sum - e.amount
      return sum
    }, 0)
  }, [state.entries])

  const droppedTotal = React.useCallback(
    (accountId: string) =>
      state.entries
        .filter((e) => e.type === "drop" && e.accountId === accountId)
        .reduce((s, e) => s + e.amount, 0),
    [state.entries],
  )

  const spentTotal = React.useCallback(
    (accountId: string) =>
      state.entries
        .filter((e) => e.type === "expense" && e.accountId === accountId)
        .reduce((s, e) => s + e.amount, 0),
    [state.entries],
  )

  const accountBalance = React.useCallback(
    (accountId: string) => droppedTotal(accountId) - spentTotal(accountId),
    [droppedTotal, spentTotal],
  )

  const entriesForAccount = React.useCallback(
    (accountId: string) => {
      const list =
        accountId === SURPLUS_ID
          ? state.entries.filter((e) => e.type === "income" || e.type === "drop")
          : state.entries.filter((e) => e.accountId === accountId)
      return [...list].sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1
        return b.createdAt - a.createdAt
      })
    },
    [state.entries],
  )

  const addEntry = React.useCallback((input: AddEntryInput) => {
    setState((prev) => ({
      ...prev,
      entries: [
        ...prev.entries,
        {
          id: uid(),
          type: input.type,
          amount: Math.abs(input.amount),
          accountId: input.accountId,
          date: input.date || today(),
          note: input.note.trim(),
          createdAt: Date.now(),
        },
      ],
    }))
  }, [])

  const deleteEntry = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== id),
    }))
  }, [])

  const addAccount = React.useCallback((number: string, label: string) => {
    setState((prev) => ({
      ...prev,
      accounts: [
        ...prev.accounts,
        { id: uid(), number: number.trim(), label: label.trim(), createdAt: Date.now() },
      ],
    }))
  }, [])

  const updateAccount = React.useCallback(
    (id: string, patch: Partial<Pick<Account, "number" | "label">>) => {
      setState((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === id
            ? {
                ...a,
                ...(patch.number !== undefined ? { number: patch.number.trim() } : {}),
                ...(patch.label !== undefined ? { label: patch.label.trim() } : {}),
              }
            : a,
        ),
      }))
    },
    [],
  )

  const deleteAccount = React.useCallback((id: string) => {
    setState((prev) => ({
      accounts: prev.accounts.filter((a) => a.id !== id),
      // Remove entries tied to this account (drops into it and expenses from it).
      entries: prev.entries.filter((e) => e.accountId !== id),
    }))
  }, [])

  const updateGroup = React.useCallback((number: string, label: string) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => (g.number === number ? { ...g, label: label.trim() } : g)),
    }))
  }, [])

  const groupBalance = React.useCallback(
    (groupNumber: string) =>
      state.accounts
        .filter((a) => groupNumberOf(a.number) === groupNumber)
        .reduce((s, a) => s + accountBalance(a.id), 0),
    [state.accounts, accountBalance],
  )

  const resetAll = React.useCallback(() => {
    setState(defaultState())
  }, [])

  const value: BudgetContextValue = {
    ...state,
    ready,
    surplusBalance,
    accountBalance,
    droppedTotal,
    spentTotal,
    entriesForAccount,
    addEntry,
    deleteEntry,
    addAccount,
    updateAccount,
    deleteAccount,
    updateGroup,
    groupBalance,
    resetAll,
  }

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>
}

export function useBudget() {
  const ctx = React.useContext(BudgetContext)
  if (!ctx) throw new Error("useBudget must be used within a BudgetProvider")
  return ctx
}
