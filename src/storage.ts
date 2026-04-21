import {
  AppState,
  Bill,
  Budget,
  Page,
  Pot,
  Transaction,
  TRANSACTION_CATEGORIES,
  User
} from "./types.js";

type StorageKey =
  | "pfa_users"
  | "pfa_transactions"
  | "pfa_budgets"
  | "pfa_pots"
  | "pfa_bills"
  | "pfa_session";

const KEYS: Record<StorageKey, StorageKey> = {
  pfa_users: "pfa_users",
  pfa_transactions: "pfa_transactions",
  pfa_budgets: "pfa_budgets",
  pfa_pots: "pfa_pots",
  pfa_bills: "pfa_bills",
  pfa_session: "pfa_session"
};

interface SessionData {
  userId: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseJsonSafely(raw: string | null): unknown {
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isUser(value: unknown): value is User {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.name) &&
    isString(value.email) &&
    isString(value.passwordHash) &&
    isString(value.createdAt)
  );
}

function isCategory(value: unknown): value is Transaction["category"] {
  return (
    isString(value) &&
    TRANSACTION_CATEGORIES.includes(value as Transaction["category"])
  );
}

function isTransaction(value: unknown): value is Transaction {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.userId) &&
    isString(value.recipient) &&
    isCategory(value.category) &&
    isString(value.date) &&
    isNumber(value.amount) &&
    (value.type === "income" || value.type === "expense")
  );
}

function isBudget(value: unknown): value is Budget {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.userId) &&
    isCategory(value.category) &&
    isNumber(value.limit)
  );
}

function isPot(value: unknown): value is Pot {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.userId) &&
    isString(value.name) &&
    isNumber(value.target) &&
    isNumber(value.saved) &&
    isString(value.color)
  );
}

function isBill(value: unknown): value is Bill {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isString(value.userId) &&
    isString(value.name) &&
    isNumber(value.amount) &&
    isString(value.dueDate) &&
    isBoolean(value.isPaid) &&
    isBoolean(value.isRecurring)
  );
}

function isSession(value: unknown): value is SessionData {
  return isRecord(value) && isString(value.userId);
}

function readArray<T>(
  key: StorageKey,
  guard: (value: unknown) => value is T
): T[] {
  try {
    const parsed = parseJsonSafely(localStorage.getItem(KEYS[key]));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(guard);
  } catch {
    return [];
  }
}

function writeArray<T>(key: StorageKey, data: T[]): void {
  try {
    localStorage.setItem(KEYS[key], JSON.stringify(data));
  } catch {
    // Ignore storage write failures in offline mode fallback.
  }
}

function hashPassword(password: string): string {
  // Lightweight local hash for demo-only authentication.
  return btoa(unescape(encodeURIComponent(password)));
}

export function getUsers(): User[] {
  return readArray("pfa_users", isUser);
}

export function saveUsers(users: User[]): void {
  writeArray("pfa_users", users);
}

export function getTransactions(): Transaction[] {
  return readArray("pfa_transactions", isTransaction);
}

export function saveTransactions(transactions: Transaction[]): void {
  writeArray("pfa_transactions", transactions);
}

export function getBudgets(): Budget[] {
  return readArray("pfa_budgets", isBudget);
}

export function saveBudgets(budgets: Budget[]): void {
  writeArray("pfa_budgets", budgets);
}

export function getPots(): Pot[] {
  return readArray("pfa_pots", isPot);
}

export function savePots(pots: Pot[]): void {
  writeArray("pfa_pots", pots);
}

export function getBills(): Bill[] {
  return readArray("pfa_bills", isBill);
}

export function saveBills(bills: Bill[]): void {
  writeArray("pfa_bills", bills);
}

export function getSessionUserId(): string | null {
  try {
    const parsed = parseJsonSafely(localStorage.getItem(KEYS.pfa_session));
    return isSession(parsed) ? parsed.userId : null;
  } catch {
    return null;
  }
}

export function saveSession(userId: string): void {
  try {
    localStorage.setItem(KEYS.pfa_session, JSON.stringify({ userId }));
  } catch {
    // Ignore storage write failures in offline mode fallback.
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(KEYS.pfa_session);
  } catch {
    // Ignore storage failures.
  }
}

export function ensureSeedData(): void {
  const users = getUsers();
  if (users.length > 0) return;

  const seedUser: User = {
    id: crypto.randomUUID(),
    name: "Demo User",
    email: "demo@pfa.app",
    passwordHash: hashPassword("password123"),
    createdAt: new Date().toISOString()
  };

  const transactions: Transaction[] = [
    { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Salary", category: "Other", date: "2026-04-01", amount: 3200, type: "income" },
    { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Groceries", category: "Food", date: "2026-04-03", amount: 98.5, type: "expense" },
    { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Cinema", category: "Entertainment", date: "2026-04-05", amount: 24, type: "expense" },
    { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Freelance", category: "Lifestyle", date: "2026-04-07", amount: 640, type: "income" },
    { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Online Course", category: "Education", date: "2026-04-08", amount: 45, type: "expense" },
    { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Taxi", category: "Transport", date: "2026-04-10", amount: 16, type: "expense" },
    { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Shopping Mall", category: "Shopping", date: "2026-04-11", amount: 120, type: "expense" }
  ];

  const budgets: Budget[] = [
    { id: crypto.randomUUID(), userId: seedUser.id, category: "Food", limit: 500 },
    { id: crypto.randomUUID(), userId: seedUser.id, category: "Entertainment", limit: 200 },
    { id: crypto.randomUUID(), userId: seedUser.id, category: "Shopping", limit: 350 }
  ];

  const pots: Pot[] = [
    { id: crypto.randomUUID(), userId: seedUser.id, name: "Emergency Fund", target: 5000, saved: 2100, color: "#4caf50" },
    { id: crypto.randomUUID(), userId: seedUser.id, name: "Vacation", target: 2500, saved: 900, color: "#2196f3" }
  ];

  const bills: Bill[] = [
    { id: crypto.randomUUID(), userId: seedUser.id, name: "Internet", amount: 60, dueDate: "2026-04-25", isPaid: false, isRecurring: true },
    { id: crypto.randomUUID(), userId: seedUser.id, name: "Electricity", amount: 90, dueDate: "2026-04-21", isPaid: true, isRecurring: true },
    { id: crypto.randomUUID(), userId: seedUser.id, name: "Streaming Service", amount: 15, dueDate: "2026-04-28", isPaid: false, isRecurring: true }
  ];

  saveUsers([seedUser]);
  saveTransactions(transactions);
  saveBudgets(budgets);
  savePots(pots);
  saveBills(bills);
}

export function getInitialState(page: Page): AppState {
  const sessionUserId = getSessionUserId();
  const users = getUsers();
  const currentUser = users.find((user) => user.id === sessionUserId) ?? null;
  return {
    currentUser,
    currentPage: page,
    transactions: getTransactions(),
    budgets: getBudgets(),
    pots: getPots(),
    bills: getBills()
  };
}

export function getPasswordHash(password: string): string {
  return hashPassword(password);
}
