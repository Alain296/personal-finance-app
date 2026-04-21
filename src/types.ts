export type Page =
  | "login"
  | "signup"
  | "dashboard"
  | "transactions"
  | "budget"
  | "pots"
  | "bills";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type TransactionCategory =
  | "Food"
  | "Lifestyle"
  | "Education"
  | "Entertainment"
  | "Shopping"
  | "Transport"
  | "Other"
  | "DiningOut"
  | "Bills"
  | "Groceries"
  | "Transportation"
  | "PersonalCare"
  | "General";

export interface Transaction {
  id: string;
  userId: string;
  recipient: string;
  category: TransactionCategory;
  date: string;
  amount: number;
  type: "income" | "expense";
}

export interface Budget {
  id: string;
  userId: string;
  category: TransactionCategory;
  limit: number;
}

export interface Pot {
  id: string;
  userId: string;
  name: string;
  target: number;
  saved: number;
  color: string;
}

export interface Bill {
  id: string;
  userId: string;
  name: string;
  amount: number;
  dueDate: string;
  isPaid: boolean;
  isRecurring: boolean;
}

export interface AppState {
  currentUser: User | null;
  currentPage: Page;
  transactions: Transaction[];
  budgets: Budget[];
  pots: Pot[];
  bills: Bill[];
}

export const TRANSACTION_CATEGORIES: TransactionCategory[] = [
  "Food",
  "Lifestyle",
  "Education",
  "Entertainment",
  "Shopping",
  "Transport",
  "Other",
  "DiningOut",
  "Bills",
  "Groceries",
  "Transportation",
  "PersonalCare",
  "General"
];
