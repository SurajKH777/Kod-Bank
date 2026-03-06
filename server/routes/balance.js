const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwtAuth = require('../middleware/jwtAuth');

// ─── GET /api/balance ─────────────────────────────────────────────────────────
router.get('/', jwtAuth, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT balance FROM kodusers WHERE uid = ? LIMIT 1`,
            [req.user.uid]
        );
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        return res.json({ success: true, balance: rows[0].balance });
    } catch (err) {
        console.error('Balance fetch error:', err);
        return res.status(500).json({ success: false, message: 'Server error.' });
    }
});

module.exports = router;
