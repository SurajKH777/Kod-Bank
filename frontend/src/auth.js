// ─── API Configuration ────────────────────────────────────────────────────────
export const API_BASE = 'http://localhost:5000/api';

/**
 * Central fetch wrapper with credential support and error handling
 */
export async function apiFetch(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
        credentials: 'include', // Always send cookies
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options,
    };

    if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
    }

    const response = await fetch(url, config);
    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
}

// ─── Auth State ─────────────────────────────────────────────────────────────── 
let _currentUser = null;

export function setCurrentUser(user) { _currentUser = user; }
export function getCurrentUser() { return _currentUser; }
export function clearCurrentUser() { _currentUser = null; }

// ─── Helper: Format Indian Rupee ─────────────────────────────────────────────
export function formatINR(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
}

// ─── Helper: Format Date ─────────────────────────────────────────────────────
export function formatDate(dateStr) {
    return new Date(dateStr).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

// ─── Helper: Show Alert ───────────────────────────────────────────────────────
export function showAlert(containerId, type, message) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    container.innerHTML = `
    <div class="alert alert-${type}" role="alert">
      <span>${icons[type] || 'ℹ️'}</span>
      <span>${message}</span>
    </div>
  `;

    // Auto-clear after 6 seconds for success
    if (type === 'success') {
        setTimeout(() => { container.innerHTML = ''; }, 6000);
    }
}

// ─── Helper: Set button loading ───────────────────────────────────────────────
export function setButtonLoading(btn, loading, originalHTML = null) {
    if (loading) {
        btn.dataset.original = btn.innerHTML;
        btn.innerHTML = `<span class="spinner"></span> Please wait...`;
        btn.disabled = true;
    } else {
        btn.innerHTML = originalHTML || btn.dataset.original || btn.innerHTML;
        btn.disabled = false;
    }
}
