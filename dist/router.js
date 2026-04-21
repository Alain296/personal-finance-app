import { getState, setCurrentPage } from "./state.js";
import { renderLoginPage } from "./pages/login.js";
import { renderSignupPage } from "./pages/signup.js";
import { renderDashboardPage } from "./pages/dashboard.js";
import { renderTransactionsPage } from "./pages/transactions.js";
import { renderBudgetPage } from "./pages/budget.js";
import { renderPotsPage } from "./pages/pots.js";
import { renderBillsPage } from "./pages/bills.js";
const PUBLIC_PAGES = ["login", "signup"];
const PAGE_TITLES = {
    login: "Login",
    signup: "Sign Up",
    dashboard: "Overview",
    transactions: "Transactions",
    budget: "Budget",
    pots: "Pots",
    bills: "Bills"
};
function parsePageFromHash() {
    const hash = window.location.hash.replace(/^#\/?/, "");
    const knownPages = ["login", "signup", "dashboard", "transactions", "budget", "pots", "bills"];
    if (knownPages.includes(hash))
        return hash;
    return "login";
}
export function navigateTo(page) {
    window.location.hash = `#/${page}`;
}
export function setupRouter(appRoot) {
    const renderRoute = () => {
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
