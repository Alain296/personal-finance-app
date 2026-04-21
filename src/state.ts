import { AppState, Bill, Budget, Page, Pot, Transaction, User } from "./types.js";

type Listener = (state: AppState) => void;

let appState: AppState = {
  currentUser: null,
  currentPage: "login",
  transactions: [],
  budgets: [],
  pots: [],
  bills: []
};

const listeners: Listener[] = [];

export function initState(state: AppState): void {
  appState = state;
}

export function getState(): AppState {
  return appState;
}

export function subscribe(listener: Listener): () => void {
  listeners.push(listener);
  return () => {
    const index = listeners.indexOf(listener);
    if (index >= 0) listeners.splice(index, 1);
  };
}

export function setCurrentPage(page: Page): void {
  appState = { ...appState, currentPage: page };
  notify();
}

export function setCurrentUser(user: User | null): void {
  appState = { ...appState, currentUser: user };
  notify();
}

export function setTransactions(transactions: Transaction[]): void {
  appState = { ...appState, transactions };
  notify();
}

export function setBudgets(budgets: Budget[]): void {
  appState = { ...appState, budgets };
  notify();
}

export function setPots(pots: Pot[]): void {
  appState = { ...appState, pots };
  notify();
}

export function setBills(bills: Bill[]): void {
  appState = { ...appState, bills };
  notify();
}

function notify(): void {
  for (const listener of listeners) listener(appState);
}
