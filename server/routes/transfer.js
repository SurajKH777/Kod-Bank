const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwtAuth = require('../middleware/jwtAuth');
const { detectFraud } = require('../utils/fraudDetection');

// ─── POST /api/transfer ───────────────────────────────────────────────────────
router.post('/', jwtAuth, async (req, res) => {
    const { toUsername, amount } = req.body;
    const senderUid = req.user.uid;
    const senderUsername = req.user.sub;

    // Validate input
    if (!toUsername || !amount) {
        return res.status(400).json({ success: false, message: 'Recipient username and amount are required.' });
    }

    const transferAmount = parseInt(amount, 10);
    if (isNaN(transferAmount) || transferAmount <= 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a positive number.' });
    }

    if (toUsername.toLowerCase() === senderUsername.toLowerCase()) {
        return res.status(400).json({ success: false, message: '❌ Cannot transfer money to yourself.' });
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // 1. Check receiver exists
        const [receivers] = await conn.query(
            `SELECT uid, username FROM kodusers WHERE username = ? LIMIT 1`,
            [toUsername]
        );
        if (receivers.length === 0) {
            await conn.rollback();
            return res.status(404).json({ success: false, message: `❌ User "${toUsername}" not found.` });
        }
        const receiver = receivers[0];

        // 2. Check sender balance
        const [senders] = await conn.query(
            `SELECT balance FROM kodusers WHERE uid = ? LIMIT 1 FOR UPDATE`,
            [senderUid]
        );
        if (senders[0].balance < transferAmount) {
            await conn.rollback();
            return res.status(400).json({ success: false, message: '❌ Insufficient balance.' });
        }

        // 3. Fraud detection (before deducting)
        const fraud = await detectFraud(senderUid, transferAmount);

        // 4. Deduct from sender
        await conn.query(
            `UPDATE kodusers SET balance = balance - ? WHERE uid = ?`,
            [transferAmount, senderUid]
        );

        // 5. Add to receiver
        await conn.query(
            `UPDATE kodusers SET balance = balance + ? WHERE uid = ?`,
            [transferAmount, receiver.uid]
        );

        // 6. Insert transaction record
        await conn.query(
            `INSERT INTO transactions (sender, receiver, amount, type) VALUES (?, ?, ?, 'transfer')`,
            [senderUid, receiver.uid, transferAmount]
        );

        await conn.commit();

        const response = {
            success: true,
            message: `✅ ₹${transferAmount.toLocaleString('en-IN')} sent to ${receiver.username} successfully!`,
        };

        if (fraud.isFraud) {
            response.fraudWarning = true;
            response.fraudReasons = fraud.reasons;
            response.message += ' ⚠️ Fraud alert logged.';
        }

        return res.json(response);
    } catch (err) {
        await conn.rollback();
        console.error('Transfer error:', err);
        return res.status(500).json({ success: false, message: 'Transfer failed. Please try again.' });
    } finally {
        conn.release();
    }
});

module.exports = router;
