import { closeModal, openModal } from "../components/modal.js";
import { createSidebar } from "../components/sidebar.js";
import { getState, setBills } from "../state.js";
import { saveBills } from "../storage.js";
import { createNumberField, createTextField } from "./utils.js";
let billsSearch = "";
let billsSort = "Latest";
let billsPage = 1;
const BILLS_PAGE_SIZE = 5;
function currency(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}
export function renderBillsPage(container) {
    const state = getState();
    const userId = state.currentUser?.id;
    if (!userId)
        return;
    container.innerHTML = "";
    const layout = document.createElement("div");
    layout.className = "app-layout";
    layout.appendChild(createSidebar());
    const bills = state.bills.filter((item) => item.userId === userId);
    const paidTotal = bills.filter((item) => item.isPaid).reduce((sum, item) => sum + item.amount, 0);
    const upcomingTotal = bills.filter((item) => !item.isPaid).reduce((sum, item) => sum + item.amount, 0);
    const dueSoonTotal = bills
        .filter((item) => !item.isPaid && new Date(item.dueDate).getTime() <= Date.now() + 7 * 24 * 60 * 60 * 1000)
        .reduce((sum, item) => sum + item.amount, 0);
    const main = document.createElement("main");
    main.className = "main-content";
    main.innerHTML = `
    <header class="page-header page-header-actions">
      <h1>Recurring Bills</h1>
      <button type="button" class="btn-dark" id="add-bill-btn">Add New Bill</button>
    </header>
    <section class="bills-layout">
      <aside>
        <article class="card total-bills-card">
          <p>Total bills</p>
          <strong>${currency(paidTotal + upcomingTotal)}</strong>
        </article>
        <article class="card bills-summary-list">
          <h3>Summary</h3>
          <p><span>Paid bills</span><span>${currency(paidTotal)}</span></p>
          <p><span>Total Upcoming</span><span>${currency(upcomingTotal)}</span></p>
          <p><span>Due Soon</span><span class="red">${currency(dueSoonTotal)}</span></p>
        </article>
      </aside>
      <section class="card">
        <div class="toolbar">
          <input id="bills-search" placeholder="Search bills" />
          <label class="toolbar-label">Sort by</label>
          <select id="bills-sort" class="small-select">
            ${["Latest", "Oldest", "Highest", "Lowest"].map((item) => `<option ${billsSort === item ? "selected" : ""}>${item}</option>`).join("")}
          </select>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Bill Title</th><th>Due Date</th><th>Status</th><th>Amount</th></tr></thead>
            <tbody id="bills-body"></tbody>
          </table>
        </div>
        <div id="bills-pagination"></div>
      </section>
    </section>
  `;
    let filtered = bills.filter((bill) => bill.name.toLowerCase().includes(billsSearch.toLowerCase()));
    filtered = sortBills(filtered, billsSort);
    const totalPages = Math.max(1, Math.ceil(filtered.length / BILLS_PAGE_SIZE));
    billsPage = Math.min(billsPage, totalPages);
    const paged = filtered.slice((billsPage - 1) * BILLS_PAGE_SIZE, billsPage * BILLS_PAGE_SIZE);
    const tbody = main.querySelector("#bills-body");
    if (tbody) {
        if (paged.length === 0) {
            const row = document.createElement("tr");
            row.innerHTML = `<td colspan="4" class="empty-row">No results.</td>`;
            tbody.appendChild(row);
        }
        else {
            paged.forEach((bill) => {
                const row = document.createElement("tr");
                row.innerHTML = `
          <td>${bill.name}</td>
          <td>${bill.dueDate}</td>
          <td class="${bill.isPaid ? "green" : "red"}">${bill.isPaid ? "Paid" : "Upcoming"}</td>
          <td>${currency(bill.amount)}</td>
        `;
                tbody.appendChild(row);
            });
        }
    }
    const pagination = main.querySelector("#bills-pagination");
    if (pagination) {
        pagination.className = "pagination";
        const prev = document.createElement("button");
        prev.type = "button";
        prev.textContent = "Prev";
        prev.disabled = billsPage <= 1;
        prev.addEventListener("click", () => {
            billsPage -= 1;
            renderBillsPage(container);
        });
        const label = document.createElement("span");
        label.textContent = `Page ${billsPage} of ${totalPages}`;
        const next = document.createElement("button");
        next.type = "button";
        next.textContent = "Next";
        next.disabled = billsPage >= totalPages;
        next.addEventListener("click", () => {
            billsPage += 1;
            renderBillsPage(container);
        });
        pagination.append(prev, label, next);
    }
    const searchInput = main.querySelector("#bills-search");
    if (searchInput) {
        searchInput.value = billsSearch;
        searchInput.addEventListener("input", (event) => {
            const target = event.target;
            if (!(target instanceof HTMLInputElement))
                return;
            billsSearch = target.value;
            billsPage = 1;
            renderBillsPage(container);
        });
    }
    main.querySelector("#bills-sort")?.addEventListener("change", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLSelectElement))
            return;
        billsSort = target.value;
        renderBillsPage(container);
    });
    main.querySelector("#add-bill-btn")?.addEventListener("click", () => openAddBillModal(container));
    layout.appendChild(main);
    container.appendChild(layout);
}
function sortBills(items, mode) {
    const cloned = [...items];
    switch (mode) {
        case "Oldest":
            return cloned.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
        case "Highest":
            return cloned.sort((a, b) => b.amount - a.amount);
        case "Lowest":
            return cloned.sort((a, b) => a.amount - b.amount);
        case "Latest":
        default:
            return cloned.sort((a, b) => b.dueDate.localeCompare(a.dueDate));
    }
}
function openAddBillModal(container) {
    const state = getState();
    if (!state.currentUser)
        return;
    const currentUser = state.currentUser;
    const form = document.createElement("form");
    form.className = "modal-form";
    const name = createTextField("Bill Name", "bill-name");
    const amount = createNumberField("Amount", "bill-amount");
    const dueDate = createTextField("Due Date", "bill-due", "date");
    const recurring = createTextField("Recurring (true/false)", "bill-recurring");
    const error = document.createElement("p");
    error.className = "form-error";
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "btn-dark";
    submit.textContent = "Save Bill";
    form.append(name.wrapper, amount.wrapper, dueDate.wrapper, recurring.wrapper, error, submit);
    const overlay = openModal({ title: "Add New Bill", content: form });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const nameValue = name.input.value.trim();
        const amountValue = Number(amount.input.value);
        const dueDateValue = dueDate.input.value;
        const recurringValue = recurring.input.value.trim().toLowerCase();
        if (!nameValue || !Number.isFinite(amountValue) || amountValue <= 0 || !dueDateValue) {
            error.textContent = "Please provide valid bill details.";
            return;
        }
        const bill = {
            id: crypto.randomUUID(),
            userId: currentUser.id,
            name: nameValue,
            amount: amountValue,
            dueDate: dueDateValue,
            isPaid: false,
            isRecurring: recurringValue === "true"
        };
        const updated = [...state.bills, bill];
        saveBills(updated);
        setBills(updated);
        closeModal(overlay);
        renderBillsPage(container);
    });
}
