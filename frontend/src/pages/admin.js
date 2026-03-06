import { renderPage, navigate, updateNavbar } from '../router.js';
import { apiFetch, formatINR, formatDate } from '../auth.js';

export async function renderAdmin(user) {
    updateNavbar(user);

    renderPage(`
    <div class="page-wrapper">
      <div class="page-header">
        <button class="page-back-btn" id="back-btn">←</button>
        <div class="page-title-group">
          <div class="page-title">🛡️ Admin Dashboard</div>
          <div class="page-desc">KodBank system monitoring &amp; fraud management</div>
        </div>
      </div>

      <!-- Stats Skeleton -->
      <div class="stats-grid" id="stats-grid">
        ${['Users', 'Transactions', 'Fraud Alerts', 'Total Volume'].map(label => `
          <div class="stat-card">
            <div class="stat-value" style="opacity:0.3">—</div>
            <div class="stat-label">${label}</div>
          </div>
        `).join('')}
      </div>

      <!-- Tab Nav -->
      <div style="display:flex; gap:12px; margin-bottom: 24px;">
        <button id="tab-users" class="btn btn-primary btn-sm">👥 All Users</button>
        <button id="tab-fraud" class="btn btn-secondary btn-sm">⚠️ Fraud Logs</button>
      </div>

      <div id="admin-table-container">
        <div class="card text-center">
          <div class="spinner" style="margin: 20px auto;"></div>
          <p class="text-muted mt-4">Loading data...</p>
        </div>
      </div>
    </div>
  `);

    document.getElementById('back-btn').addEventListener('click', () => navigate('/dashboard'));

    // Load stats
    loadStats();

    // Tab switching
    let currentTab = 'users';
    document.getElementById('tab-users').addEventListener('click', () => {
        currentTab = 'users';
        document.getElementById('tab-users').className = 'btn btn-primary btn-sm';
        document.getElementById('tab-fraud').className = 'btn btn-secondary btn-sm';
        loadUsers();
    });
    document.getElementById('tab-fraud').addEventListener('click', () => {
        currentTab = 'fraud';
        document.getElementById('tab-users').className = 'btn btn-secondary btn-sm';
        document.getElementById('tab-fraud').className = 'btn btn-primary btn-sm';
        loadFraudLogs();
    });

    // Initial load: users
    loadUsers();
}

async function loadStats() {
    const { ok, data } = await apiFetch('/admin/stats');
    if (!ok) return;

    const s = data.stats;
    const grid = document.getElementById('stats-grid');
    grid.innerHTML = `
    <div class="stat-card">
      <div class="stat-value">${s.totalUsers}</div>
      <div class="stat-label">Total Users</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${s.totalTransactions}</div>
      <div class="stat-label">Transactions</div>
    </div>
    <div class="stat-card">
      <div class="stat-value" style="background: var(--gradient-danger); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;">
        ${s.totalFraudAlerts}
      </div>
      <div class="stat-label">Fraud Alerts</div>
    </div>
    <div class="stat-card">
      <div class="stat-value" style="background: var(--gradient-success); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;">
        ${formatINR(s.totalVolume)}
      </div>
      <div class="stat-label">Total Volume</div>
    </div>
  `;
}

async function loadUsers() {
    const container = document.getElementById('admin-table-container');
    container.innerHTML = `<div class="card text-center"><div class="spinner" style="margin:20px auto;"></div></div>`;

    const { ok, data } = await apiFetch('/admin/users');
    if (!ok) {
        container.innerHTML = `<div class="alert alert-error">❌ ${data.message}</div>`;
        return;
    }

    const rows = data.users.map(u => `
    <tr>
      <td>${u.uid}</td>
      <td style="color: var(--text-primary); font-weight: 600;">${u.username}</td>
      <td>${u.email}</td>
      <td>${u.phone || '—'}</td>
      <td style="color:var(--brand-success);">${formatINR(u.balance)}</td>
      <td>
        <span class="role-badge ${u.role.toLowerCase()}">${u.role}</span>
      </td>
      <td>${formatDate(u.created_at)}</td>
    </tr>
  `).join('');

    container.innerHTML = `
    <div class="section-title mb-4" style="margin-bottom:16px;">
      <div class="section-icon" style="background:rgba(99,102,241,0.1)">👥</div>
      All Users (${data.users.length})
    </div>
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>#</th><th>Username</th><th>Email</th><th>Phone</th>
            <th>Balance</th><th>Role</th><th>Joined</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

async function loadFraudLogs() {
    const container = document.getElementById('admin-table-container');
    container.innerHTML = `<div class="card text-center"><div class="spinner" style="margin:20px auto;"></div></div>`;

    const { ok, data } = await apiFetch('/admin/fraudlogs');
    if (!ok) {
        container.innerHTML = `<div class="alert alert-error">❌ ${data.message}</div>`;
        return;
    }

    if (data.fraudLogs.length === 0) {
        container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">✅</div>
        <p>No fraud alerts detected. System is clean!</p>
      </div>
    `;
        return;
    }

    const rows = data.fraudLogs.map(log => `
    <tr>
      <td>${log.id}</td>
      <td style="color:var(--text-primary); font-weight:600;">${log.username || '—'}</td>
      <td style="color:var(--brand-danger);">${formatINR(log.amount)}</td>
      <td style="color:var(--brand-warning); max-width:400px; white-space: normal;">${log.reason}</td>
      <td>${formatDate(log.created_at)}</td>
    </tr>
  `).join('');

    container.innerHTML = `
    <div class="section-title mb-4" style="margin-bottom:16px;">
      <div class="section-icon" style="background:rgba(239,68,68,0.1)">⚠️</div>
      Fraud Alerts (${data.fraudLogs.length})
    </div>
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>#</th><th>User</th><th>Amount</th><th>Reason</th><th>Time</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}
