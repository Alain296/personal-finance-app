import { navigateTo } from "../router.js";
import { getState } from "../state.js";
import { Page } from "../types.js";

interface NavItem {
  page: Extract<Page, "dashboard" | "transactions" | "budget" | "pots" | "bills">;
  label: string;
  icon: string;
}

const ITEMS: NavItem[] = [
  { page: "dashboard", label: "Overview", icon: "H" },
  { page: "transactions", label: "Transactions", icon: "T" },
  { page: "budget", label: "Budgets", icon: "B" },
  { page: "pots", label: "Pots", icon: "P" },
  { page: "bills", label: "Recurring bills", icon: "R" }
];

let expanded = false;

export function createSidebar(): HTMLElement {
  const state = getState();
  const sidebar = document.createElement("aside");
  sidebar.className = `sidebar ${expanded ? "expanded" : "collapsed"}`;

  const brand = document.createElement("h2");
  brand.className = "brand";
  brand.textContent = expanded ? "finance" : "f";

  const nav = document.createElement("nav");
  nav.className = "nav";

  for (const item of ITEMS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `nav-item ${state.currentPage === item.page ? "active" : ""}`;
    button.innerHTML = `<span class="icon">${item.icon}</span>${expanded ? `<span class="label">${item.label}</span>` : ""}`;
    button.addEventListener("click", () => navigateTo(item.page));
    nav.appendChild(button);
  }

  const minimizeBtn = document.createElement("button");
  minimizeBtn.type = "button";
  minimizeBtn.className = "logout-btn";
  minimizeBtn.textContent = expanded ? "Minimize Menu" : ">>";
  minimizeBtn.addEventListener("click", () => {
    expanded = !expanded;
    window.dispatchEvent(new Event("hashchange"));
  });

  sidebar.append(brand, nav, minimizeBtn);
  return sidebar;
}
