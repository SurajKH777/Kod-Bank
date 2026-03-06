import { renderPage, navigate, updateNavbar } from '../router.js';
import { apiFetch } from '../auth.js';

export async function renderQR(user) {
    updateNavbar(user);

    renderPage(`
    <div class="page-wrapper narrow" style="max-width: 520px;">
      <div class="page-header">
        <button class="page-back-btn" id="back-btn">←</button>
        <div class="page-title-group">
          <div class="page-title">📱 QR Payment</div>
          <div class="page-desc">Share your QR code to receive payments</div>
        </div>
      </div>

      <div class="card text-center">
        <div id="qr-loader">
          <div class="spinner" style="margin: 30px auto;"></div>
          <p class="text-muted mt-4">Generating your secure QR code...</p>
        </div>
        <div id="qr-content" style="display:none;">
          <div class="qr-container">
            <div class="qr-card">
              <img id="qr-image" alt="KodBank QR Code" />
            </div>
            <div class="qr-username" id="qr-username"></div>
            <div class="qr-hint" id="qr-hint"></div>
            <button id="download-btn" class="btn btn-secondary mt-4">
              ⬇️ Download QR Code
            </button>
          </div>
        </div>
        <div id="qr-error" style="display:none;"></div>
      </div>

      <div class="card mt-4" style="margin-top:16px;">
        <div style="font-size:0.85rem; color: var(--text-secondary); line-height: 1.7;">
          <strong style="color:var(--text-primary)">How it works:</strong><br/>
          1. Share your QR code with the sender<br/>
          2. They scan it using KodBank app or any QR scanner<br/>
          3. Funds are transferred instantly to your account
        </div>
      </div>
    </div>
  `);

    document.getElementById('back-btn').addEventListener('click', () => navigate('/dashboard'));

    const { ok, data } = await apiFetch('/qrcode');

    document.getElementById('qr-loader').style.display = 'none';

    if (ok) {
        const qrContent = document.getElementById('qr-content');
        const qrImg = document.getElementById('qr-image');
        const qrUsername = document.getElementById('qr-username');
        const qrHint = document.getElementById('qr-hint');

        qrImg.src = data.qrCode;
        qrUsername.textContent = `@${data.username}`;
        qrHint.textContent = data.message;
        qrContent.style.display = 'block';

        // Download button
        document.getElementById('download-btn').addEventListener('click', () => {
            const link = document.createElement('a');
            link.href = data.qrCode;
            link.download = `kodbank-qr-${data.username}.png`;
            link.click();
        });
    } else {
        const errDiv = document.getElementById('qr-error');
        errDiv.style.display = 'block';
        errDiv.innerHTML = `<div class="alert alert-error">❌ ${data.message}</div>`;
    }
}
