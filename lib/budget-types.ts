export const SURPLUS_ID = "surplus"

export type EntryType = "income" | "drop" | "expense"

/**
 * A group header from the paper budget, e.g. "100 Giving", "200 Needs".
 * Accounts belong to a group based on their hundreds digit (101 -> 100).
 */
export interface Group {
  /** Hundreds-based number as a string, e.g. "100", "200". */
  number: string
  /** Group label, e.g. "Needs". */
  label: string
}

export interface Account {
  id: string
  /** Account number as shown on the paper budget, e.g. "101" */
  number: string
  /** Human label for the category, e.g. "Groceries" */
  label: string
  createdAt: number
}

export interface Entry {
  id: string
  type: EntryType
  /** Always a positive number; the type determines direction. */
  amount: number
  /**
   * The category account this entry belongs to.
   * - income: SURPLUS_ID
   * - drop:   destination category account id (money leaves Surplus, enters here)
   * - expense: category account id the money is spent from
   */
  accountId: string
  /** ISO date string (yyyy-mm-dd) */
  date: string
  note: string
  createdAt: number
}

export interface BudgetState {
  groups: Group[]
  accounts: Account[]
  entries: Entry[]
}

/**
 * Derive the group number ("100", "200", ...) for an account number.
 * Falls back to "0" (Other) when the number can't be parsed.
 */
export function groupNumberOf(accountNumber: string): string {
  const n = Number.parseInt(accountNumber, 10)
  if (!Number.isFinite(n)) return "0"
  return String(Math.floor(n / 100) * 100)
}
