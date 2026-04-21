import { TRANSACTION_CATEGORIES } from "./types.js";
const KEYS = {
    pfa_users: "pfa_users",
    pfa_transactions: "pfa_transactions",
    pfa_budgets: "pfa_budgets",
    pfa_pots: "pfa_pots",
    pfa_bills: "pfa_bills",
    pfa_session: "pfa_session"
};
function isRecord(value) {
    return typeof value === "object" && value !== null;
}
function parseJsonSafely(raw) {
    if (raw === null)
        return null;
    try {
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
}
function isString(value) {
    return typeof value === "string";
}
function isNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}
function isBoolean(value) {
    return typeof value === "boolean";
}
function isUser(value) {
    return (isRecord(value) &&
        isString(value.id) &&
        isString(value.name) &&
        isString(value.email) &&
        isString(value.passwordHash) &&
        isString(value.createdAt));
}
function isCategory(value) {
    return (isString(value) &&
        TRANSACTION_CATEGORIES.includes(value));
}
function isTransaction(value) {
    return (isRecord(value) &&
        isString(value.id) &&
        isString(value.userId) &&
        isString(value.recipient) &&
        isCategory(value.category) &&
        isString(value.date) &&
        isNumber(value.amount) &&
        (value.type === "income" || value.type === "expense"));
}
function isBudget(value) {
    return (isRecord(value) &&
        isString(value.id) &&
        isString(value.userId) &&
        isCategory(value.category) &&
        isNumber(value.limit));
}
function isPot(value) {
    return (isRecord(value) &&
        isString(value.id) &&
        isString(value.userId) &&
        isString(value.name) &&
        isNumber(value.target) &&
        isNumber(value.saved) &&
        isString(value.color));
}
function isBill(value) {
    return (isRecord(value) &&
        isString(value.id) &&
        isString(value.userId) &&
        isString(value.name) &&
        isNumber(value.amount) &&
        isString(value.dueDate) &&
        isBoolean(value.isPaid) &&
        isBoolean(value.isRecurring));
}
function isSession(value) {
    return isRecord(value) && isString(value.userId);
}
function readArray(key, guard) {
    try {
        const parsed = parseJsonSafely(localStorage.getItem(KEYS[key]));
        if (!Array.isArray(parsed))
            return [];
        return parsed.filter(guard);
    }
    catch {
        return [];
    }
}
function writeArray(key, data) {
    try {
        localStorage.setItem(KEYS[key], JSON.stringify(data));
    }
    catch {
        // Ignore storage write failures in offline mode fallback.
    }
}
function hashPassword(password) {
    // Lightweight local hash for demo-only authentication.
    return btoa(unescape(encodeURIComponent(password)));
}
export function getUsers() {
    return readArray("pfa_users", isUser);
}
export function saveUsers(users) {
    writeArray("pfa_users", users);
}
export function getTransactions() {
    return readArray("pfa_transactions", isTransaction);
}
export function saveTransactions(transactions) {
    writeArray("pfa_transactions", transactions);
}
export function getBudgets() {
    return readArray("pfa_budgets", isBudget);
}
export function saveBudgets(budgets) {
    writeArray("pfa_budgets", budgets);
}
export function getPots() {
    return readArray("pfa_pots", isPot);
}
export function savePots(pots) {
    writeArray("pfa_pots", pots);
}
export function getBills() {
    return readArray("pfa_bills", isBill);
}
export function saveBills(bills) {
    writeArray("pfa_bills", bills);
}
export function getSessionUserId() {
    try {
        const parsed = parseJsonSafely(localStorage.getItem(KEYS.pfa_session));
        return isSession(parsed) ? parsed.userId : null;
    }
    catch {
        return null;
    }
}
export function saveSession(userId) {
    try {
        localStorage.setItem(KEYS.pfa_session, JSON.stringify({ userId }));
    }
    catch {
        // Ignore storage write failures in offline mode fallback.
    }
}
export function clearSession() {
    try {
        localStorage.removeItem(KEYS.pfa_session);
    }
    catch {
        // Ignore storage failures.
    }
}
export function ensureSeedData() {
    const users = getUsers();
    if (users.length > 0)
        return;
    const seedUser = {
        id: crypto.randomUUID(),
        name: "Demo User",
        email: "demo@pfa.app",
        passwordHash: hashPassword("password123"),
        createdAt: new Date().toISOString()
    };
    const transactions = [
        { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Salary", category: "Other", date: "2026-04-01", amount: 3200, type: "income" },
        { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Groceries", category: "Food", date: "2026-04-03", amount: 98.5, type: "expense" },
        { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Cinema", category: "Entertainment", date: "2026-04-05", amount: 24, type: "expense" },
        { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Freelance", category: "Lifestyle", date: "2026-04-07", amount: 640, type: "income" },
        { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Online Course", category: "Education", date: "2026-04-08", amount: 45, type: "expense" },
        { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Taxi", category: "Transport", date: "2026-04-10", amount: 16, type: "expense" },
        { id: crypto.randomUUID(), userId: seedUser.id, recipient: "Shopping Mall", category: "Shopping", date: "2026-04-11", amount: 120, type: "expense" }
    ];
    const budgets = [
        { id: crypto.randomUUID(), userId: seedUser.id, category: "Food", limit: 500 },
        { id: crypto.randomUUID(), userId: seedUser.id, category: "Entertainment", limit: 200 },
        { id: crypto.randomUUID(), userId: seedUser.id, category: "Shopping", limit: 350 }
    ];
    const pots = [
        { id: crypto.randomUUID(), userId: seedUser.id, name: "Emergency Fund", target: 5000, saved: 2100, color: "#4caf50" },
        { id: crypto.randomUUID(), userId: seedUser.id, name: "Vacation", target: 2500, saved: 900, color: "#2196f3" }
    ];
    const bills = [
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
export function getInitialState(page) {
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
export function getPasswordHash(password) {
    return hashPassword(password);
}
