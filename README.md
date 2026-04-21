# Personal Finance App

A fully offline Personal Finance Single Page Application (SPA) built with vanilla HTML, CSS, and strict TypeScript (no frameworks).

## Live Project Goals

This project was built to provide a complete personal finance workflow with:

- authentication pages (`#/login`, `#/signup`)
- dashboard overview (`#/dashboard`)
- transactions management (`#/transactions`)
- budgets tracking (`#/budget`)
- savings pots (`#/pots`)
- recurring bills (`#/bills`)

All data persistence is handled through `localStorage`, so the app works offline.

## Tech Stack

- HTML5
- CSS3 (modular style files)
- TypeScript (`strict: true`, no `any`)
- Hash-based SPA routing
- Browser `localStorage` for persistence

## Project Structure

```text
personal-finance-app/
├── index.html
├── styles/
│   ├── main.css
│   ├── auth.css
│   ├── dashboard.css
│   └── components.css
├── src/
│   ├── types.ts
│   ├── storage.ts
│   ├── auth.ts
│   ├── router.ts
│   ├── state.ts
│   ├── pages/
│   │   ├── login.ts
│   │   ├── signup.ts
│   │   ├── dashboard.ts
│   │   ├── transactions.ts
│   │   ├── budget.ts
│   │   ├── pots.ts
│   │   └── bills.ts
│   ├── components/
│   │   ├── sidebar.ts
│   │   ├── modal.ts
│   │   └── pagination.ts
│   └── main.ts
└── tsconfig.json
```

## Main Features Implemented

### 1) Authentication

- Login and Sign Up forms with validation
- Email format validation
- Password minimum length validation on Sign Up
- Session handling with `pfa_session`
- Login is the first page on app load

### 2) Dashboard / Overview

- Balance, income, and expense summary cards
- Overview sections for Pots, Budgets, Transactions, and Recurring Bills
- Top-right logout action
- Sidebar navigation and minimize/expand behavior

### 3) Transactions

- Search transactions
- Sort options (latest, oldest, alphabetical, amount-based)
- Category filter
- Table with positive/negative amount coloring
- Add transaction modal
- Pagination

### 4) Budget

- Budget cards with spent vs. limit
- Add budget modal with category and theme color
- Expanded category options
- Multi-color budget summary ring
- Theme color persistence for budget categories

### 5) Pots

- Pot cards with progress bars
- Add new pot modal
- Theme color options
- Add money / withdraw actions

### 6) Bills

- Recurring bills summary cards
- Search + sort for bills
- Add new bill modal
- Prev/Next pagination

## Data Persistence Keys

- `pfa_users`
- `pfa_transactions`
- `pfa_budgets`
- `pfa_pots`
- `pfa_bills`
- `pfa_session`

## Seed Data

On first launch, the app seeds demo data automatically:

- demo user
- sample transactions
- sample budgets
- sample pots
- sample bills

## How to Run Locally

1. Open terminal in project folder:

   ```bash
   cd "d:\\Downloads\\personal-finance-app"
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Compile TypeScript:

   ```bash
   npx tsc
   ```

4. Start a static server:

   ```bash
   npx serve .
   ```

5. Open:

   - `http://localhost:3000/#/login`

## Quality Notes

- TypeScript strict mode is enabled.
- `any` is not used.
- LocalStorage reads are guarded with parsing + type checks.
- IDs are generated using `crypto.randomUUID()`.

## Repository

GitHub: [https://github.com/Alain296/personal-finance-app](https://github.com/Alain296/personal-finance-app)
