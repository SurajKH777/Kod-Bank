const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwtAuth = require('../middleware/jwtAuth');

// ─── GET /api/transactions ────────────────────────────────────────────────────
router.get('/', jwtAuth, async (req, res) => {
    const uid = req.user.uid;

    try {
        const [rows] = await pool.query(
            `SELECT
        t.id,
        t.amount,
        t.type,
        t.created_at,
        s.username AS sender_name,
        r.username AS receiver_name,
        CASE WHEN t.sender = ? THEN 'sent' ELSE 'received' END AS direction
      FROM transactions t
      LEFT JOIN kodusers s ON t.sender = s.uid
      LEFT JOIN kodusers r ON t.receiver = r.uid
      WHERE t.sender = ? OR t.receiver = ?
      ORDER BY t.created_at DESC
      LIMIT 20`,
            [uid, uid, uid]
        );

        const formatted = rows.map(tx => ({
            id: tx.id,
            amount: tx.amount,
            type: tx.type,
            created_at: tx.created_at,
            direction: tx.direction,
            label:
                tx.direction === 'sent'
                    ? `Sent ₹${Number(tx.amount).toLocaleString('en-IN')} → ${tx.receiver_name}`
                    : `Received ₹${Number(tx.amount).toLocaleString('en-IN')} ← ${tx.sender_name}`,
        }));

        return res.json({ success: true, transactions: formatted });
    } catch (err) {
        console.error('Transactions error:', err);
        return res.status(500).json({ success: false, message: 'Could not fetch transactions.' });
    }
});

module.exports = router;
