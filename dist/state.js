let appState = {
    currentUser: null,
    currentPage: "login",
    transactions: [],
    budgets: [],
    pots: [],
    bills: []
};
const listeners = [];
export function initState(state) {
    appState = state;
}
export function getState() {
    return appState;
}
export function subscribe(listener) {
    listeners.push(listener);
    return () => {
        const index = listeners.indexOf(listener);
        if (index >= 0)
            listeners.splice(index, 1);
    };
}
export function setCurrentPage(page) {
    appState = { ...appState, currentPage: page };
    notify();
}
export function setCurrentUser(user) {
    appState = { ...appState, currentUser: user };
    notify();
}
export function setTransactions(transactions) {
    appState = { ...appState, transactions };
    notify();
}
export function setBudgets(budgets) {
    appState = { ...appState, budgets };
    notify();
}
export function setPots(pots) {
    appState = { ...appState, pots };
    notify();
}
export function setBills(bills) {
    appState = { ...appState, bills };
    notify();
}
function notify() {
    for (const listener of listeners)
        listener(appState);
}
