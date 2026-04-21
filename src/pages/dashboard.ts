import { logout } from "../auth.js";
import { createSidebar } from "../components/sidebar.js";
import { navigateTo } from "../router.js";
import { getState } from "../state.js";

function currency(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export function renderDashboardPage(container: HTMLElement): void {
  const state = getState();
  const userId = state.currentUser?.id;
  if (!userId) return;

  const transactions = state.transactions.filter((item) => item.userId === userId);
  const income = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  const balance = income - expenses;
  const budgets = state.budgets.filter((item) => item.userId === userId);
  const pots = state.pots.filter((item) => item.userId === userId);
  const bills = state.bills.filter((item) => item.userId === userId);
  const paidBills = bills.filter((item) => item.isPaid).reduce((sum, item) => sum + item.amount, 0);
  const upcomingBills = bills.filter((item) => !item.isPaid).reduce((sum, item) => sum + item.amount, 0);
  const dueSoonBills = bills
    .filter((item) => !item.isPaid && new Date(item.dueDate).getTime() <= Date.now() + 7 * 24 * 60 * 60 * 1000)
    .reduce((sum, item) => sum + item.amount, 0);

  const budgetLimitTotal = budgets.reduce((sum, item) => sum + item.limit, 0);
  const budgetSpentTotal = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const budgetRing = createBudgetRing(budgets, transactions);

  container.innerHTML = "";
  const layout = document.createElement("div");
  layout.className = "app-layout";
  layout.appendChild(createSidebar());

  const main = document.createElement("main");
  main.className = "main-content";
  main.innerHTML = `
    <header class="page-header page-header-actions">
      <h1>Overview</h1>
      <button type="button" class="btn-dark" id="overview-logout">Logout</button>
    </header>
    <section class="cards-grid overview-top-cards">
      <article class="card summary dark"><h3>Current Balance</h3><p>${currency(balance)}</p></article>
      <article class="card summary"><h3>Income</h3><p>${currency(income)}</p></article>
      <article class="card summary"><h3>Expenses</h3><p>${currency(expenses)}</p></article>
    </section>
    <section class="overview-grid">
      <article class="card overview-panel">
        <div class="panel-head"><h2>Pots</h2><a href="#/pots">See Details</a></div>
        <div class="mini-stat"><strong>Pots</strong><span>${currency(pots.reduce((sum, item) => sum + item.saved, 0))}</span></div>
      </article>
      <article class="card overview-panel">
        <div class="panel-head"><h2>Budgets</h2><a href="#/budget">See Details</a></div>
        <div class="budget-ring" style="background:${budgetRing}">
          <strong>${currency(budgetSpentTotal)}</strong>
          <small>of ${currency(budgetLimitTotal)} limit</small>
        </div>
      </article>
      <article class="card overview-panel">
        <div class="panel-head"><h2>Transactions</h2><a href="#/transactions">See Details</a></div>
        <ul id="recent-transactions" class="list compact"></ul>
      </article>
      <article class="card overview-panel">
        <div class="panel-head"><h2>Recurring Bills</h2><a href="#/bills">See Details</a></div>
        <div class="bill-summary-box"><span>Paid Bills</span><strong>${currency(paidBills)}</strong></div>
        <div class="bill-summary-box"><span>Total Upcoming</span><strong>${currency(upcomingBills)}</strong></div>
        <div class="bill-summary-box"><span>Due Soon</span><strong>${currency(dueSoonBills)}</strong></div>
      </article>
    </section>
  `;

  const recentList = main.querySelector<HTMLUListElement>("#recent-transactions");
  if (recentList) {
    const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    if (recent.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = "No Data Provided";
      recentList.appendChild(empty);
    } else {
      recent.forEach((item) => recentList.appendChild(renderTransactionRow(item)));
    }
  }
  main.querySelector<HTMLButtonElement>("#overview-logout")?.addEventListener("click", () => {
    logout();
    navigateTo("login");
  });

  layout.appendChild(main);
  container.appendChild(layout);
}

function renderTransactionRow(item: { recipient: string; category: string; amount: number; type: "income" | "expense" }): HTMLLIElement {
  const li = document.createElement("li");
  const prefix = item.type === "expense" ? "-" : "+";
  const cls = item.type === "expense" ? "red" : "green";
  li.innerHTML = `<span>${item.recipient}</span><span class="${cls}">${prefix}${currency(item.amount)}</span>`;
  return li;
}

function createBudgetRing(
  budgets: Array<{ category: string; limit: number }>,
  transactions: Array<{ category: string; amount: number; type: "income" | "expense" }>
): string {
  if (budgets.length === 0) return "conic-gradient(#d7d7e3 100%)";
  const palette = ["#6b6a81", "#2b9f88", "#67b9d1", "#c26b43", "#7a66b3", "#cc4f3a", "#ddb794"];
  const totalLimit = budgets.reduce((sum, item) => sum + item.limit, 0);
  if (totalLimit <= 0) return "conic-gradient(#d7d7e3 100%)";

  let start = 0;
  const segments: string[] = [];
  budgets.forEach((budget, index) => {
    const spent = transactions
      .filter((item) => item.type === "expense" && item.category === budget.category)
      .reduce((sum, item) => sum + item.amount, 0);
    const used = Math.max(0.05, Math.min(1, spent / budget.limit)) * (budget.limit / totalLimit) * 100;
    const end = Math.min(100, start + used);
    segments.push(`${palette[index % palette.length]} ${start}% ${end}%`);
    start = end;
  });
  if (start < 100) segments.push(`#ececf2 ${start}% 100%`);
  return `conic-gradient(${segments.join(",")})`;
}
