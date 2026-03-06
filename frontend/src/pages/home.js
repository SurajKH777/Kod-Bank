import { renderPage, navigate, updateNavbar } from '../router.js';
import { clearCurrentUser } from '../auth.js';

export function renderHome() {
    // Hide navbar on landing page
    updateNavbar(null);

    renderPage(`
    <div class="landing-container">
      <div class="landing-badge">
        <span>🏦</span>
        <span>Next-Generation Digital Banking</span>
      </div>

      <h1 class="landing-title">
        Banking That<br/>
        <span class="gradient-text">Thinks For You</span>
      </h1>

      <p class="landing-desc">
        KodBank AI Banking System delivers secure digital banking with voice commands,
        instant transfers, QR payments, and real-time fraud detection — all in one platform.
      </p>

      <div class="landing-actions">
        <button id="btn-get-started" class="btn btn-primary btn-lg">
          🚀 Get Started
        </button>
        <button id="btn-login" class="btn btn-secondary btn-lg">
          🔐 Sign In
        </button>
      </div>

      <div class="landing-features">
        <div class="feature-chip">
          <div class="feature-chip-icon">🎙️</div>
          <span>AI Voice Banking</span>
        </div>
        <div class="feature-chip">
          <div class="feature-chip-icon">⚡</div>
          <span>Instant Transfers</span>
        </div>
        <div class="feature-chip">
          <div class="feature-chip-icon">📱</div>
          <span>QR Payments</span>
        </div>
        <div class="feature-chip">
          <div class="feature-chip-icon">🛡️</div>
          <span>Fraud Detection</span>
        </div>
        <div class="feature-chip">
          <div class="feature-chip-icon">🔒</div>
          <span>JWT + HttpOnly Cookies</span>
        </div>
        <div class="feature-chip">
          <div class="feature-chip-icon">📊</div>
          <span>Admin Dashboard</span>
        </div>
      </div>
    </div>
  `);

    document.getElementById('btn-get-started').addEventListener('click', () => navigate('/register'));
    document.getElementById('btn-login').addEventListener('click', () => navigate('/login'));
}
