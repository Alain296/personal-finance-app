import { getInitialState, ensureSeedData } from "./storage.js";
import { initState } from "./state.js";
import { setupRouter } from "./router.js";
function boot() {
    const app = document.getElementById("app");
    if (!(app instanceof HTMLElement))
        return;
    ensureSeedData();
    const initialState = getInitialState("login");
    initState(initialState);
    setupRouter(app);
}
boot();
