const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwtAuth = require('../middleware/jwtAuth');
const adminAuth = require('../middleware/adminAuth');

// Both middlwares applied to all admin routes
router.use(jwtAuth, adminAuth);

// ─── GET /api/admin/users ─────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
    try {
        const [users] = await pool.query(
            `SELECT uid, username, email, phone, balance, role, created_at FROM kodusers ORDER BY created_at DESC`
        );
        return res.json({ success: true, users });
    } catch (err) {
        console.error('Admin users error:', err);
        return res.status(500).json({ success: false, message: 'Could not fetch users.' });
    }
});

// ─── GET /api/admin/fraudlogs ─────────────────────────────────────────────────
router.get('/fraudlogs', async (req, res) => {
    try {
        const [logs] = await pool.query(
            `SELECT fl.id, fl.amount, fl.reason, fl.created_at, u.username
       FROM fraud_logs fl
       LEFT JOIN kodusers u ON fl.uid = u.uid
       ORDER BY fl.created_at DESC
       LIMIT 100`
        );
        return res.json({ success: true, fraudLogs: logs });
    } catch (err) {
        console.error('Admin fraud logs error:', err);
        return res.status(500).json({ success: false, message: 'Could not fetch fraud logs.' });
    }
});

// ─── GET /api/admin/stats ─────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
    try {
        const [[{ totalUsers }]] = await pool.query(`SELECT COUNT(*) as totalUsers FROM kodusers`);
        const [[{ totalTransactions }]] = await pool.query(`SELECT COUNT(*) as totalTransactions FROM transactions`);
        const [[{ totalFraudAlerts }]] = await pool.query(`SELECT COUNT(*) as totalFraudAlerts FROM fraud_logs`);
        const [[{ totalVolume }]] = await pool.query(`SELECT SUM(amount) as totalVolume FROM transactions`);

        return res.json({
            success: true,
            stats: {
                totalUsers,
                totalTransactions,
                totalFraudAlerts,
                totalVolume: totalVolume || 0,
            },
        });
    } catch (err) {
        console.error('Admin stats error:', err);
        return res.status(500).json({ success: false, message: 'Could not fetch stats.' });
    }
});

module.exports = router;
