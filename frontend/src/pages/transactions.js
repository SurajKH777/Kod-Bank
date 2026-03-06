import { renderPage, navigate, updateNavbar } from '../router.js';
import { apiFetch, formatINR, formatDate } from '../auth.js';

export async function renderTransactions(user) {
    updateNavbar(user);

    renderPage(`
    <div class="page-wrapper">
      <div class="page-header">
        <button class="page-back-btn" id="back-btn">←</button>
        <div class="page-title-group">
          <div class="page-title">📊 Transaction History</div>
          <div class="page-desc">Your last 20 transactions</div>
        </div>
      </div>

      <div id="tx-container">
        <div class="card text-center">
          <div class="spinner" style="margin: 20px auto;"></div>
          <p class="text-muted mt-4">Loading transactions...</p>
        </div>
      </div>
    </div>
  `);

    document.getElementById('back-btn').addEventListener('click', () => navigate('/dashboard'));

    const { ok, data } = await apiFetch('/transactions');
    const container = document.getElementById('tx-container');

    if (!ok) {
        container.innerHTML = `<div class="alert alert-error">❌ ${data.message}</div>`;
        return;
    }

    const txs = data.transactions;

    if (txs.length === 0) {
        container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <p>No transactions yet. Make your first transfer!</p>
      </div>
    `;
        return;
    }

    const listHtml = txs.map((tx, i) => `
    <div class="tx-item" style="animation-delay: ${i * 0.05}s">
      <div class="tx-icon ${tx.direction}">
        ${tx.direction === 'sent' ? '↗️' : '↙️'}
      </div>
      <div class="tx-info">
        <div class="tx-label">${tx.label}</div>
        <div class="tx-date">${formatDate(tx.created_at)}</div>
      </div>
      <div class="tx-amount ${tx.direction}">
        ${tx.direction === 'sent' ? '-' : '+'}${formatINR(tx.amount)}
      </div>
    </div>
  `).join('');

    container.innerHTML = `
    <div class="section-header">
      <div class="section-title">
        <div class="section-icon" style="background:rgba(245,158,11,0.1)">📋</div>
        Recent Activity
      </div>
      <span style="font-size:0.8rem; color:var(--text-muted)">${txs.length} record(s)</span>
    </div>
    <div class="tx-list">${listHtml}</div>
  `;
}
