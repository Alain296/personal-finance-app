import { createModalFormField, createNumberField, createSelectField, createTextField } from "./utils.js";
import { createPagination } from "../components/pagination.js";
import { createSidebar } from "../components/sidebar.js";
import { closeModal, openModal } from "../components/modal.js";
import { getState, setTransactions } from "../state.js";
import { saveTransactions } from "../storage.js";
import { TRANSACTION_CATEGORIES } from "../types.js";
const PAGE_SIZE = 6;
let currentPage = 1;
let searchTerm = "";
let sortBy = "Latest";
let categoryFilter = "All Transactions";
function currency(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}
export function renderTransactionsPage(container) {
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
    main.innerHTML = `
    <header class="page-header page-header-actions">
      <h1>Transactions</h1>
      <button type="button" class="btn-dark" id="add-transaction-btn">Add New Transaction</button>
    </header>
    <section class="card">
      <div class="toolbar">
        <input id="transaction-search" placeholder="Search transaction" />
        <label class="toolbar-label">Sort by</label>
        <select id="transaction-sort" class="small-select">
          ${["Latest", "Oldest", "A-Z", "Z-A", "Highest", "Lowest"].map((option) => `<option ${sortBy === option ? "selected" : ""}>${option}</option>`).join("")}
        </select>
        <label class="toolbar-label">Filter by Category</label>
        <select id="transaction-filter" class="small-select">
          <option ${categoryFilter === "All Transactions" ? "selected" : ""}>All Transactions</option>
          ${TRANSACTION_CATEGORIES.map((category) => `<option ${categoryFilter === category ? "selected" : ""}>${category}</option>`).join("")}
        </select>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Recipient/Sender</th><th>Category</th><th>Transaction Date</th><th>Amount</th></tr></thead>
          <tbody id="transactions-body"></tbody>
        </table>
      </div>
      <div id="transactions-pagination"></div>
    </section>
  `;
    const all = state.transactions.filter((item) => item.userId === userId);
    let filtered = all.filter((item) => item.recipient.toLowerCase().includes(searchTerm.toLowerCase()));
    if (categoryFilter !== "All Transactions") {
        filtered = filtered.filter((item) => item.category === categoryFilter);
    }
    filtered = sortTransactions(filtered, sortBy);
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    currentPage = Math.min(currentPage, totalPages);
    const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const tbody = main.querySelector("#transactions-body");
    if (tbody) {
        if (paged.length === 0) {
            const tr = document.createElement("tr");
            tr.innerHTML = `<td colspan="4" class="empty-row">No results.</td>`;
            tbody.appendChild(tr);
        }
        else {
            paged.forEach((item) => {
                const tr = document.createElement("tr");
                const sign = item.type === "expense" ? "-" : "+";
                const color = item.type === "expense" ? "red" : "green";
                tr.innerHTML = `
          <td>${item.recipient}</td>
          <td>${item.category}</td>
          <td>${item.date}</td>
          <td class="${color}">${sign}${currency(item.amount)}</td>
        `;
                tbody.appendChild(tr);
            });
        }
    }
    const paginationHost = main.querySelector("#transactions-pagination");
    if (paginationHost) {
        paginationHost.appendChild(createPagination({
            totalItems: filtered.length,
            pageSize: PAGE_SIZE,
            currentPage,
            onPageChange: (page) => {
                currentPage = page;
                renderTransactionsPage(container);
            }
        }));
    }
    const searchInput = main.querySelector("#transaction-search");
    if (searchInput) {
        searchInput.value = searchTerm;
        searchInput.addEventListener("input", (event) => {
            const target = event.target;
            if (!(target instanceof HTMLInputElement))
                return;
            searchTerm = target.value;
            currentPage = 1;
            renderTransactionsPage(container);
        });
    }
    const sortSelect = main.querySelector("#transaction-sort");
    if (sortSelect) {
        sortSelect.addEventListener("change", (event) => {
            const target = event.target;
            if (!(target instanceof HTMLSelectElement))
                return;
            sortBy = target.value;
            renderTransactionsPage(container);
        });
    }
    const filterSelect = main.querySelector("#transaction-filter");
    if (filterSelect) {
        filterSelect.addEventListener("change", (event) => {
            const target = event.target;
            if (!(target instanceof HTMLSelectElement))
                return;
            categoryFilter = target.value;
            currentPage = 1;
            renderTransactionsPage(container);
        });
    }
    const addBtn = main.querySelector("#add-transaction-btn");
    addBtn?.addEventListener("click", () => openCreateTransactionModal(container));
    layout.appendChild(main);
    container.appendChild(layout);
}
function sortTransactions(items, mode) {
    const cloned = [...items];
    switch (mode) {
        case "Oldest":
            return cloned.sort((a, b) => a.date.localeCompare(b.date));
        case "A-Z":
            return cloned.sort((a, b) => a.recipient.localeCompare(b.recipient));
        case "Z-A":
            return cloned.sort((a, b) => b.recipient.localeCompare(a.recipient));
        case "Highest":
            return cloned.sort((a, b) => b.amount - a.amount);
        case "Lowest":
            return cloned.sort((a, b) => a.amount - b.amount);
        case "Latest":
        default:
            return cloned.sort((a, b) => b.date.localeCompare(a.date));
    }
}
function openCreateTransactionModal(container) {
    const state = getState();
    if (!state.currentUser)
        return;
    const currentUser = state.currentUser;
    const form = document.createElement("form");
    form.className = "modal-form";
    const recipientInput = createTextField("Transaction Name", "recipient");
    recipientInput.input.placeholder = "e.g Urban Services Hub";
    const categorySelect = createSelectField("Category", "category", TRANSACTION_CATEGORIES);
    const dateInput = createTextField("Date", "date", "date");
    const amountInput = createNumberField("Amount", "amount");
    amountInput.input.placeholder = "e.g 1000";
    const recurringWrapper = document.createElement("label");
    recurringWrapper.className = "checkbox-row";
    recurringWrapper.innerHTML = `Recurring <input type="checkbox" id="transaction-recurring" />`;
    const error = createModalFormField("error", "");
    error.className = "form-error";
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "btn-dark";
    submit.textContent = "Save Transaction";
    form.append(recipientInput.wrapper, dateInput.wrapper, categorySelect.wrapper, amountInput.wrapper, recurringWrapper, error, submit);
    const overlay = openModal({ title: "Add New Transaction", content: form });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const recipient = recipientInput.input.value.trim();
        const date = dateInput.input.value;
        const amount = Number(amountInput.input.value);
        const categoryValue = categorySelect.select.value;
        if (!recipient || !date || !Number.isFinite(amount) || amount <= 0) {
            error.textContent = "Please complete all fields with valid values.";
            return;
        }
        if (!TRANSACTION_CATEGORIES.includes(categoryValue))
            return;
        const transaction = {
            id: crypto.randomUUID(),
            userId: currentUser.id,
            recipient,
            date,
            amount,
            type: "expense",
            category: categoryValue
        };
        const updated = [...state.transactions, transaction];
        saveTransactions(updated);
        setTransactions(updated);
        closeModal(overlay);
        renderTransactionsPage(container);
    });
}
