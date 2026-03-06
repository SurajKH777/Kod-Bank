import { renderPage, navigate, updateNavbar } from '../router.js';
import { apiFetch, showAlert, setButtonLoading } from '../auth.js';

export async function renderTransfer(user) {
    updateNavbar(user);

    renderPage(`
    <div class="page-wrapper narrow" style="max-width: 560px;">
      <div class="page-header">
        <button class="page-back-btn" id="back-btn">←</button>
        <div class="page-title-group">
          <div class="page-title">💸 Transfer Money</div>
          <div class="page-desc">Send money instantly to any KodBank user</div>
        </div>
      </div>

      <div class="card">
        <div id="transfer-alert"></div>
        <div id="fraud-alert"></div>

        <form id="transfer-form">
          <div class="form-group">
            <label class="form-label" for="to-username">Recipient Username</label>
            <input id="to-username" class="form-input" type="text"
              placeholder="Enter recipient's username" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="transfer-amount">Amount (₹)</label>
            <input id="transfer-amount" class="form-input" type="number"
              placeholder="e.g. 500" min="1" required />
          </div>
          <button id="transfer-btn" type="submit" class="btn btn-primary mt-4">
            💸 Send Money
          </button>
        </form>

        <div class="divider"></div>
        <div style="font-size:0.8rem; color: var(--text-muted); line-height: 1.6;">
          <strong style="color:var(--brand-warning)">⚠️ Fraud Detection Active</strong><br/>
          Transfers over ₹50,000 or more than 5 transfers per minute will trigger fraud alerts.
        </div>
      </div>
    </div>
  `);

    document.getElementById('back-btn').addEventListener('click', () => navigate('/dashboard'));

    const form = document.getElementById('transfer-form');
    const btn = document.getElementById('transfer-btn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const toUsername = document.getElementById('to-username').value.trim();
        const amount = parseInt(document.getElementById('transfer-amount').value, 10);

        document.getElementById('transfer-alert').innerHTML = '';
        document.getElementById('fraud-alert').innerHTML = '';

        if (!toUsername || !amount || amount <= 0) {
            showAlert('transfer-alert', 'error', 'Please fill in all fields with valid values.');
            return;
        }

        setButtonLoading(btn, true);

        const { ok, data } = await apiFetch('/transfer', {
            method: 'POST',
            body: { toUsername, amount },
        });

        setButtonLoading(btn, false);

        if (ok) {
            showAlert('transfer-alert', 'success', data.message);
            form.reset();
            if (data.fraudWarning) {
                setTimeout(() => {
                    document.getElementById('fraud-alert').innerHTML = `
            <div class="alert alert-warning">
              <div>
                <strong>⚠️ Fraud Alert Triggered</strong><br/>
                ${data.fraudReasons.map(r => `• ${r}`).join('<br/>')}
              </div>
            </div>
          `;
                }, 500);
            }
        } else {
            showAlert('transfer-alert', 'error', data.message || 'Transfer failed.');
        }
    });
}
