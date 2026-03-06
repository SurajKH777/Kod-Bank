import { renderPage, navigate, updateNavbar } from '../router.js';
import { apiFetch, setCurrentUser, showAlert, setButtonLoading } from '../auth.js';

export function renderLogin() {
    updateNavbar(null);

    renderPage(`
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="auth-logo-icon">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="48" height="48" rx="14" fill="url(#lg1)"/>
              <path d="M14 24L20 18L26 24L32 18" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M14 30L20 24L26 30L32 24" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>
              <defs><linearGradient id="lg1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><stop stop-color="#6366f1"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs>
            </svg>
          </div>
          <span class="auth-logo-text">KodBank</span>
        </div>

        <h1 class="auth-title">Welcome Back</h1>
        <p class="auth-subtitle">Sign in to your secure account</p>

        <div id="login-alert"></div>

        <form id="login-form" autocomplete="on">
          <div class="form-group">
            <label class="form-label" for="login-username">Username</label>
            <input id="login-username" class="form-input" type="text"
              placeholder="Enter your username" autocomplete="username" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="login-password">Password</label>
            <input id="login-password" class="form-input" type="password"
              placeholder="Enter your password" autocomplete="current-password" required />
          </div>
          <button id="login-btn" type="submit" class="btn btn-primary mt-4">
            🔐 Sign In
          </button>
        </form>

        <div class="auth-link">
          Don't have an account? <a id="to-register">Create one →</a>
        </div>
        <div class="auth-link mt-4" style="font-size:0.78rem; color: var(--text-muted);">
          Demo admin: <code style="color:var(--brand-accent)">admin</code> / <code style="color:var(--brand-accent)">Admin@123</code>
        </div>
      </div>
    </div>
  `);

    document.getElementById('to-register').addEventListener('click', () => navigate('/register'));

    const form = document.getElementById('login-form');
    const btn = document.getElementById('login-btn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        if (!username || !password) {
            showAlert('login-alert', 'error', 'Please fill in all fields.');
            return;
        }

        setButtonLoading(btn, true);

        const { ok, data } = await apiFetch('/login', {
            method: 'POST',
            body: { username, password },
        });

        setButtonLoading(btn, false);

        if (ok) {
            setCurrentUser(data.user);
            updateNavbar(data.user);
            navigate('/dashboard');
        } else {
            showAlert('login-alert', 'error', data.message || 'Login failed.');
        }
    });
}
