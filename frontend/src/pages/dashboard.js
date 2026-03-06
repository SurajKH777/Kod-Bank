import { renderPage, navigate, updateNavbar } from '../router.js';
import { apiFetch, clearCurrentUser, formatINR, showAlert } from '../auth.js';
import confetti from 'canvas-confetti';

export async function renderDashboard(user) {
    updateNavbar(user);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? '☀️ Good Morning' : hour < 18 ? '👋 Good Afternoon' : '🌙 Good Evening';

    const isAdmin = user.role === 'Admin';

    renderPage(`
    <div class="page-wrapper">
      <!-- Hero Banner -->
      <div class="dashboard-hero">
        <div class="hero-greeting">${greeting}</div>
        <div class="hero-name">${user.username} 👑</div>
        <div class="hero-subtitle">Your KodBank AI Banking Portal</div>
      </div>

      <!-- Quick Actions Grid -->
      <div class="section-header">
        <div class="section-title">
          <div class="section-icon" style="background: rgba(99,102,241,0.1)">⚡</div>
          Quick Actions
        </div>
      </div>

      <div class="action-grid" id="action-grid">
        <button class="action-btn" id="btn-balance">
          <div class="action-icon" style="background: linear-gradient(135deg,rgba(6,182,212,0.15),rgba(99,102,241,0.15))">💰</div>
          <span class="action-btn-label">Check Balance</span>
        </button>
        <button class="action-btn" id="btn-transfer">
          <div class="action-icon" style="background: linear-gradient(135deg,rgba(139,92,246,0.15),rgba(99,102,241,0.15))">💸</div>
          <span class="action-btn-label">Transfer Money</span>
        </button>
        <button class="action-btn" id="btn-qr">
          <div class="action-icon" style="background: linear-gradient(135deg,rgba(16,185,129,0.15),rgba(6,182,212,0.15))">📱</div>
          <span class="action-btn-label">QR Payment</span>
        </button>
        <button class="action-btn" id="btn-transactions">
          <div class="action-icon" style="background: linear-gradient(135deg,rgba(245,158,11,0.15),rgba(239,68,68,0.15))">📊</div>
          <span class="action-btn-label">Transactions</span>
        </button>
        <button class="action-btn" id="btn-voice">
          <div class="action-icon" style="background: linear-gradient(135deg,rgba(99,102,241,0.15),rgba(236,72,153,0.15))">🎙️</div>
          <span class="action-btn-label">Voice Assistant</span>
        </button>
        ${isAdmin ? `
        <button class="action-btn" id="btn-admin">
          <div class="action-icon" style="background: linear-gradient(135deg,rgba(245,158,11,0.15),rgba(239,68,68,0.15))">🛡️</div>
          <span class="action-btn-label">Admin Panel</span>
        </button>
        ` : ''}
        <button class="action-btn" id="btn-logout" style="border-color: rgba(239,68,68,0.2)">
          <div class="action-icon" style="background: rgba(239,68,68,0.12)">🚪</div>
          <span class="action-btn-label" style="color:#f87171">Logout</span>
        </button>
      </div>

      <!-- Balance reveal area -->
      <div id="balance-reveal"></div>
    </div>
  `);

    // Action handlers
    document.getElementById('btn-balance').addEventListener('click', checkBalance);
    document.getElementById('btn-transfer').addEventListener('click', () => navigate('/transfer'));
    document.getElementById('btn-qr').addEventListener('click', () => navigate('/qr'));
    document.getElementById('btn-transactions').addEventListener('click', () => navigate('/transactions'));
    document.getElementById('btn-voice').addEventListener('click', () => navigate('/voice'));
    document.getElementById('btn-logout').addEventListener('click', doLogout);
    if (isAdmin) {
        document.getElementById('btn-admin').addEventListener('click', () => navigate('/admin'));
    }
}

async function checkBalance() {
    const reveal = document.getElementById('balance-reveal');
    reveal.innerHTML = `<div class="balance-display"><div class="spinner" style="margin:0 auto"></div></div>`;

    const { ok, data } = await apiFetch('/balance');

    if (ok) {
        const balance = Number(data.balance);
        reveal.innerHTML = `
      <div class="balance-display">
        <div class="balance-label">Available Balance</div>
        <div class="balance-amount">${formatINR(balance)}</div>
        <div class="balance-currency">Indian Rupee • KodBank Savings</div>
        <button class="btn btn-secondary btn-sm mt-4" id="close-balance">✕ Close</button>
      </div>
    `;
        // Confetti 🎉
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981'],
        });

        document.getElementById('close-balance').addEventListener('click', () => {
            reveal.innerHTML = '';
        });
    } else {
        reveal.innerHTML = `<div class="alert alert-error">❌ ${data.message}</div>`;
    }
}

async function doLogout() {
    await apiFetch('/logout', { method: 'POST' });
    clearCurrentUser();
    navigate('/login');
}
