import { renderPage, navigate, updateNavbar } from '../router.js';
import { apiFetch, showAlert, setButtonLoading } from '../auth.js';

export function renderRegister() {
    updateNavbar(null);

    renderPage(`
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="auth-logo-icon">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="48" height="48" rx="14" fill="url(#rg1)"/>
              <path d="M14 24L20 18L26 24L32 18" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M14 30L20 24L26 30L32 24" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>
              <defs><linearGradient id="rg1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#6366f1"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
            </svg>
          </div>
          <span class="auth-logo-text">KodBank</span>
        </div>

        <h1 class="auth-title">Create Account</h1>
        <p class="auth-subtitle">Join KodBank — open your free account</p>

        <div id="register-alert"></div>

        <form id="register-form" autocomplete="on">
          <div class="form-group">
            <label class="form-label" for="reg-username">Username</label>
            <input id="reg-username" class="form-input" type="text"
              placeholder="Choose a unique username" autocomplete="username" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-email">Email Address</label>
            <input id="reg-email" class="form-input" type="email"
              placeholder="your@email.com" autocomplete="email" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-phone">Phone Number</label>
            <input id="reg-phone" class="form-input" type="tel"
              placeholder="+91 9876543210" autocomplete="tel" />
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-password">Password</label>
            <input id="reg-password" class="form-input" type="password"
              placeholder="Min. 6 characters" autocomplete="new-password" required />
          </div>
          <button id="register-btn" type="submit" class="btn btn-primary mt-4">
            🎉 Create Account
          </button>
        </form>

        <div class="auth-link">
          Already have an account? <a id="to-login">Sign in →</a>
        </div>
        <div class="auth-link" style="font-size:0.78rem; color: var(--text-muted); margin-top: 12px;">
          🎁 New accounts start with <strong style="color:var(--brand-success)">₹1,00,000</strong> welcome bonus
        </div>
      </div>
    </div>
  `);

    document.getElementById('to-login').addEventListener('click', () => navigate('/login'));

    const form = document.getElementById('register-form');
    const btn = document.getElementById('register-btn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const phone = document.getElementById('reg-phone').value.trim();
        const password = document.getElementById('reg-password').value;

        if (!username || !email || !password) {
            showAlert('register-alert', 'error', 'Username, email, and password are required.');
            return;
        }
        if (password.length < 6) {
            showAlert('register-alert', 'error', 'Password must be at least 6 characters.');
            return;
        }

        setButtonLoading(btn, true);

        const { ok, data } = await apiFetch('/register', {
            method: 'POST',
            body: { username, email, phone, password },
        });

        setButtonLoading(btn, false);

        if (ok) {
            showAlert('register-alert', 'success', data.message);
            setTimeout(() => navigate('/login'), 2000);
        } else {
            showAlert('register-alert', 'error', data.message || 'Registration failed.');
        }
    });
}
