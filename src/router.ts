import { getState, setCurrentPage } from "./state.js";
import { Page } from "./types.js";
import { renderLoginPage } from "./pages/login.js";
import { renderSignupPage } from "./pages/signup.js";
import { renderDashboardPage } from "./pages/dashboard.js";
import { renderTransactionsPage } from "./pages/transactions.js";
import { renderBudgetPage } from "./pages/budget.js";
import { renderPotsPage } from "./pages/pots.js";
import { renderBillsPage } from "./pages/bills.js";

const PUBLIC_PAGES: Page[] = ["login", "signup"];
const PAGE_TITLES: Record<Page, string> = {
  login: "Login",
  signup: "Sign Up",
  dashboard: "Overview",
  transactions: "Transactions",
  budget: "Budget",
  pots: "Pots",
  bills: "Bills"
};

function parsePageFromHash(): Page {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const knownPages: Page[] = ["login", "signup", "dashboard", "transactions", "budget", "pots", "bills"];
  if (knownPages.includes(hash as Page)) return hash as Page;
  return "login";
}

export function navigateTo(page: Page): void {
  window.location.hash = `#/${page}`;
}

export function setupRouter(appRoot: HTMLElement): void {
  const renderRoute = (): void => {
    const page = parsePageFromHash();
    const state = getState();
    const isAuthenticated = state.currentUser !== null;

    if (!isAuthenticated && !PUBLIC_PAGES.includes(page)) {
      navigateTo("login");
      return;
    }

    setCurrentPage(page);
    document.title = `Personal Finance App - ${PAGE_TITLES[page]}`;
    switch (page) {
      case "login":
        renderLoginPage(appRoot);
        break;
      case "signup":
        renderSignupPage(appRoot);
        break;
      case "dashboard":
        renderDashboardPage(appRoot);
        break;
      case "transactions":
        renderTransactionsPage(appRoot);
        break;
      case "budget":
        renderBudgetPage(appRoot);
        break;
      case "pots":
        renderPotsPage(appRoot);
        break;
      case "bills":
        renderBillsPage(appRoot);
        break;
      default:
        renderLoginPage(appRoot);
    }
  };

  window.addEventListener("hashchange", renderRoute);
  navigateTo("login");
  renderRoute();
}
