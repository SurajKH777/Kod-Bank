const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwtAuth = require('../middleware/jwtAuth');

// ─── POST /api/logout ─────────────────────────────────────────────────────────
router.post('/', jwtAuth, async (req, res) => {
    const token = req.cookies?.auth_token;

    try {
        // Remove token from CJWT table
        if (token) {
            await pool.query(`DELETE FROM CJWT WHERE token = ?`, [token]);
        }
    } catch (err) {
        console.error('Logout DB cleanup error:', err);
    }

    // Clear the cookie
    res.clearCookie('auth_token', {
        httpOnly: true,
        sameSite: 'lax',
    });

    return res.json({ success: true, message: '👋 Logged out successfully. See you again!' });
});

module.exports = router;
