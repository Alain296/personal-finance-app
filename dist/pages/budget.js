import { closeModal, openModal } from "../components/modal.js";
import { createSidebar } from "../components/sidebar.js";
import { getState, setBudgets } from "../state.js";
import { saveBudgets } from "../storage.js";
import { TRANSACTION_CATEGORIES } from "../types.js";
import { createNumberField, createSelectField } from "./utils.js";
const BUDGET_THEME_KEY = "pfa_budget_themes";
const THEME_COLORS = {
    Green: "#2b8c84",
    Grey: "#6f6e82",
    Cyan: "#67b9d1",
    Orange: "#c26b43",
    Purple: "#7a66b3",
    Red: "#cc4f3a",
    Yellow: "#ddb794",
    Navy: "#2f3149",
    Turquoise: "#5e8786",
    Brown: "#9c6b51",
    Magenta: "#944f74"
};
function currency(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}
export function renderBudgetPage(container) {
    const state = getState();
    const userId = state.currentUser?.id;
    if (!userId)
        return;
    container.innerHTML = "";
    const layout = document.createElement("div");
    layout.className = "app-layout";
    layout.appendChild(createSidebar());
    const main = document.createElement("main");
    main.className = "main-content";
    const budgets = state.budgets.filter((item) => item.userId === userId);
    const budgetThemes = readBudgetThemes();
    const totalLimit = budgets.reduce((sum, item) => sum + item.limit, 0);
    const totalSpent = state.transactions
        .filter((trx) => trx.userId === userId && trx.type === "expense")
        .reduce((sum, trx) => sum + trx.amount, 0);
    const ringBackground = getBudgetRingBackground(budgets, budgetThemes);
    main.innerHTML = `
    <header class="page-header page-header-actions">
      <h1>Budgets</h1>
      <button type="button" class="btn-dark" id="add-budget-btn">Add Budget</button>
    </header>
    <section class="budget-layout">
      <article class="card budget-summary-card">
        <div class="budget-ring" style="background:${ringBackground}">
          <strong>${currency(totalSpent)}</strong>
          <small>of ${currency(totalLimit)} limit</small>
        </div>
        <h3>Spending Summary</h3>
        <div class="summary-list" id="budget-summary-list"></div>
      </article>
      <div id="budget-grid" class="budget-grid"></div>
    </section>
  `;
    const summary = main.querySelector("#budget-summary-list");
    if (summary) {
        budgets.forEach((budget) => {
            const spent = state.transactions
                .filter((trx) => trx.userId === userId && trx.type === "expense" && trx.category === budget.category)
                .reduce((sum, trx) => sum + trx.amount, 0);
            const row = document.createElement("p");
            row.className = "summary-row";
            const color = budgetThemes[budget.category] ?? "#6f6e82";
            row.innerHTML = `<span><i class="summary-dot" style="background:${color}"></i>${budget.category}</span><span>${currency(spent)} of ${currency(budget.limit)}</span>`;
            summary.appendChild(row);
        });
    }
    const grid = main.querySelector("#budget-grid");
    if (grid) {
        budgets.forEach((budget) => {
            const spent = state.transactions
                .filter((trx) => trx.userId === userId && trx.type === "expense" && trx.category === budget.category)
                .reduce((sum, trx) => sum + trx.amount, 0);
            const percent = budget.limit > 0 ? Math.min(100, (spent / budget.limit) * 100) : 0;
            const card = document.createElement("article");
            card.className = "card budget-detail-card";
            card.innerHTML = `
        <div class="budget-title-row"><h3>${budget.category}</h3><button class="icon-btn">...</button></div>
        <p>Maximum of ${currency(budget.limit)}</p>
        <div class="progress-track"><span class="progress-fill" style="width:${percent}%;background:${budgetThemes[budget.category] ?? "#7d7a95"};"></span></div>
        <div class="budget-stats"><span><small>Spent</small>${currency(spent)}</span><span><small>Free</small>${currency(Math.max(0, budget.limit - spent))}</span></div>
        <div class="latest-spending">Latest Spending</div>
      `;
            grid.appendChild(card);
        });
    }
    main.querySelector("#add-budget-btn")?.addEventListener("click", () => openAddBudgetModal(container));
    layout.appendChild(main);
    container.appendChild(layout);
}
function openAddBudgetModal(container) {
    const state = getState();
    if (!state.currentUser)
        return;
    const currentUser = state.currentUser;
    const form = document.createElement("form");
    form.className = "modal-form";
    const helper = document.createElement("p");
    helper.className = "modal-helper";
    helper.textContent = "Choose a category to set a spending budget. These categories can help you monitor spending.";
    const category = createSelectField("Category", "budget-category", TRANSACTION_CATEGORIES);
    const limit = createNumberField("Spending Limit", "budget-limit");
    const theme = createSelectField("Theme", "budget-theme", Object.keys(THEME_COLORS));
    const error = document.createElement("p");
    error.className = "form-error";
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "btn-dark";
    submit.textContent = "Save Budget";
    limit.input.placeholder = "e.g. 2000";
    form.append(helper, category.wrapper, limit.wrapper, theme.wrapper, error, submit);
    const overlay = openModal({ title: "Add New Budget", content: form });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const catValue = category.select.value;
        const limitValue = Number(limit.input.value);
        if (!TRANSACTION_CATEGORIES.includes(catValue) || !Number.isFinite(limitValue) || limitValue <= 0) {
            error.textContent = "Please provide valid category and limit.";
            return;
        }
        const selectedTheme = THEME_COLORS[theme.select.value];
        if (!selectedTheme) {
            error.textContent = "Please select a valid theme.";
            return;
        }
        const budget = {
            id: crypto.randomUUID(),
            userId: currentUser.id,
            category: catValue,
            limit: limitValue
        };
        const updated = [...state.budgets, budget];
        const budgetThemes = readBudgetThemes();
        budgetThemes[catValue] = selectedTheme;
        writeBudgetThemes(budgetThemes);
        saveBudgets(updated);
        setBudgets(updated);
        closeModal(overlay);
        renderBudgetPage(container);
    });
}
function readBudgetThemes() {
    try {
        const raw = localStorage.getItem(BUDGET_THEME_KEY);
        if (!raw)
            return {};
        const parsed = JSON.parse(raw);
        if (typeof parsed !== "object" || parsed === null)
            return {};
        const entries = Object.entries(parsed);
        const result = {};
        entries.forEach(([key, value]) => {
            if (typeof value === "string")
                result[key] = value;
        });
        return result;
    }
    catch {
        return {};
    }
}
function writeBudgetThemes(themes) {
    try {
        localStorage.setItem(BUDGET_THEME_KEY, JSON.stringify(themes));
    }
    catch {
        // Ignore offline storage failures.
    }
}
function getBudgetRingBackground(budgets, themes) {
    if (budgets.length === 0)
        return "conic-gradient(#d7d7e3 100%)";
    const totalLimit = budgets.reduce((sum, item) => sum + item.limit, 0);
    if (totalLimit <= 0)
        return "conic-gradient(#d7d7e3 100%)";
    let start = 0;
    const slices = [];
    budgets.forEach((budget) => {
        const width = (budget.limit / totalLimit) * 100;
        const end = Math.min(100, start + width);
        const color = themes[budget.category] ?? "#6f6e82";
        slices.push(`${color} ${start}% ${end}%`);
        start = end;
    });
    if (start < 100)
        slices.push(`#ececf2 ${start}% 100%`);
    return `conic-gradient(${slices.join(",")})`;
}
