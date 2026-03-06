const express = require('express');
const router = express.Router();
const jwtAuth = require('../middleware/jwtAuth');
const { generateQRCode } = require('../utils/qrGenerator');

// ─── GET /api/qrcode ──────────────────────────────────────────────────────────
router.get('/', jwtAuth, async (req, res) => {
    try {
        const username = req.user.sub;
        const qrDataURL = await generateQRCode(username);

        return res.json({
            success: true,
            username,
            qrCode: qrDataURL,
            message: `Scan to pay ${username} via KodBank`,
        });
    } catch (err) {
        console.error('QR generation error:', err);
        return res.status(500).json({ success: false, message: 'Could not generate QR code.' });
    }
});

module.exports = router;
