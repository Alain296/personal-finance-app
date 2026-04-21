import { signup } from "../auth.js";
import { navigateTo } from "../router.js";

export function renderSignupPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="auth-layout">
      <section class="auth-left">
        <div class="auth-brand">finance</div>
        <div class="auth-illustration" aria-hidden="true"></div>
        <h1>Keep track of your money and save for your future</h1>
        <p>Personal finance app puts you in control of your spending. Track transactions, set budgets, and add to savings pots easily.</p>
      </section>
      <section class="auth-right">
        <form class="auth-form" id="signup-form">
          <h2>Create Account</h2>
          <label>Name<input type="text" id="signup-name" required placeholder="Name" /></label>
          <label>Email<input type="email" id="signup-email" required placeholder="name@email.com" /></label>
          <label>Password<input type="password" id="signup-password" required placeholder="********" /></label>
          <small>Password must be at least 8 characters.</small>
          <p class="form-error" id="signup-error"></p>
          <button type="submit" class="btn-dark">Create Account</button>
          <p>Already have an account? <a href="#/login">Login</a></p>
        </form>
      </section>
    </div>
  `;

  const form = container.querySelector<HTMLFormElement>("#signup-form");
  const nameInput = container.querySelector<HTMLInputElement>("#signup-name");
  const emailInput = container.querySelector<HTMLInputElement>("#signup-email");
  const passwordInput = container.querySelector<HTMLInputElement>("#signup-password");
  const errorEl = container.querySelector<HTMLParagraphElement>("#signup-error");
  if (!form || !nameInput || !emailInput || !passwordInput || !errorEl) return;

  form.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();
    const result = signup(nameInput.value, emailInput.value, passwordInput.value);
    if (!result.success) {
      errorEl.textContent = result.message;
      return;
    }
    errorEl.textContent = "";
    navigateTo("login");
  });
}
