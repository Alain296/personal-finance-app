import { login } from "../auth.js";
import { navigateTo } from "../router.js";

export function renderLoginPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="auth-layout">
      <section class="auth-left">
        <div class="auth-brand">finance</div>
        <div class="auth-illustration" aria-hidden="true"></div>
        <h1>Keep track of your money and save for your future</h1>
        <p>Personal finance app puts you in control of your spending. Track transactions, set budgets, and add to savings pots easily.</p>
      </section>
      <section class="auth-right">
        <form class="auth-form" id="login-form">
          <h2>Login</h2>
          <label>Email<input type="email" id="login-email" required placeholder="name@email.com" /></label>
          <label>Password<input type="password" id="login-password" required placeholder="********" /></label>
          <p class="form-error" id="login-error"></p>
          <button type="submit" class="btn-dark">Login</button>
          <p>Need to create an account? <a href="#/signup">Sign Up</a></p>
        </form>
      </section>
    </div>
  `;

  const form = container.querySelector<HTMLFormElement>("#login-form");
  const emailInput = container.querySelector<HTMLInputElement>("#login-email");
  const passwordInput = container.querySelector<HTMLInputElement>("#login-password");
  const errorEl = container.querySelector<HTMLParagraphElement>("#login-error");
  if (!form || !emailInput || !passwordInput || !errorEl) return;

  form.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();
    const result = login(emailInput.value, passwordInput.value);
    if (!result.success) {
      errorEl.textContent = result.message;
      return;
    }
    errorEl.textContent = "";
    navigateTo("dashboard");
  });
}
