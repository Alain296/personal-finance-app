import { closeModal, openModal } from "../components/modal.js";
import { createSidebar } from "../components/sidebar.js";
import { getState, setPots } from "../state.js";
import { savePots } from "../storage.js";
import { createNumberField, createSelectField, createTextField } from "./utils.js";
const POT_THEMES = [
    { label: "Green", color: "#2b9f88" },
    { label: "Blue", color: "#3b82f6" },
    { label: "Purple", color: "#8b5cf6" },
    { label: "Orange", color: "#f59e0b" },
    { label: "Pink", color: "#ec4899" }
];
function currency(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}
export function renderPotsPage(container) {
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
      <h1>Pots</h1>
      <button type="button" class="btn-dark" id="add-pot-btn">Add New Pot</button>
    </header>
    <section class="cards-grid" id="pots-grid"></section>
  `;
    const grid = main.querySelector("#pots-grid");
    if (grid) {
        state.pots.filter((item) => item.userId === userId).forEach((pot) => {
            const percent = pot.target > 0 ? Math.min(100, (pot.saved / pot.target) * 100) : 0;
            const card = document.createElement("article");
            card.className = "card";
            card.innerHTML = `
        <h3>${pot.name}</h3>
        <p>${currency(pot.saved)} of ${currency(pot.target)}</p>
        <div class="progress-track"><span class="progress-fill" style="width:${percent}%;background:${pot.color};"></span></div>
      `;
            const actions = document.createElement("div");
            actions.className = "inline-actions";
            const addMoney = document.createElement("button");
            addMoney.type = "button";
            addMoney.textContent = "Add Money";
            addMoney.addEventListener("click", () => adjustPot(container, pot.id, 1));
            const withdraw = document.createElement("button");
            withdraw.type = "button";
            withdraw.textContent = "Withdraw";
            withdraw.addEventListener("click", () => adjustPot(container, pot.id, -1));
            actions.append(addMoney, withdraw);
            card.appendChild(actions);
            grid.appendChild(card);
        });
    }
    main.querySelector("#add-pot-btn")?.addEventListener("click", () => openAddPotModal(container));
    layout.appendChild(main);
    container.appendChild(layout);
}
function openAddPotModal(container) {
    const state = getState();
    if (!state.currentUser)
        return;
    const currentUser = state.currentUser;
    const form = document.createElement("form");
    form.className = "modal-form";
    const helper = document.createElement("p");
    helper.className = "modal-helper";
    helper.textContent = "Choose a category to set a spending budget. These categories can help you monitor spending.";
    const name = createTextField("Pot Name", "pot-name");
    name.input.maxLength = 30;
    name.input.placeholder = "e.g. Rainy Days";
    const target = createNumberField("Target Amount", "pot-target");
    target.input.placeholder = "e.g 2000";
    const theme = createSelectField("Theme", "pot-theme", POT_THEMES.map((item) => item.label));
    const error = document.createElement("p");
    error.className = "form-error";
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "btn-dark";
    submit.textContent = "Save Pot";
    form.append(helper, name.wrapper, target.wrapper, theme.wrapper, error, submit);
    const overlay = openModal({ title: "Add New Pot", content: form });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const nameValue = name.input.value.trim();
        const targetValue = Number(target.input.value);
        const selectedTheme = POT_THEMES.find((item) => item.label === theme.select.value);
        const colorValue = selectedTheme?.color ?? "#3b82f6";
        if (!nameValue || !Number.isFinite(targetValue) || targetValue <= 0) {
            error.textContent = "Please provide valid pot details.";
            return;
        }
        const pot = {
            id: crypto.randomUUID(),
            userId: currentUser.id,
            name: nameValue,
            target: targetValue,
            saved: 0,
            color: colorValue
        };
        const updated = [...state.pots, pot];
        savePots(updated);
        setPots(updated);
        closeModal(overlay);
        renderPotsPage(container);
    });
}
function adjustPot(container, potId, direction) {
    const valueRaw = window.prompt(direction > 0 ? "Amount to add:" : "Amount to withdraw:");
    if (valueRaw === null)
        return;
    const value = Number(valueRaw);
    if (!Number.isFinite(value) || value <= 0)
        return;
    const state = getState();
    const updated = state.pots.map((pot) => {
        if (pot.id !== potId)
            return pot;
        const nextSaved = Math.max(0, pot.saved + value * direction);
        return { ...pot, saved: nextSaved };
    });
    savePots(updated);
    setPots(updated);
    renderPotsPage(container);
}
