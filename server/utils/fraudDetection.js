const pool = require('../db');

/**
 * Rule-based fraud detection engine
 * Rules:
 *  1. Transaction amount > ₹50,000
 *  2. More than 5 transfers within 1 minute by the same user
 */
async function detectFraud(uid, amount) {
    const flags = [];

    // Rule 1: Large transaction
    if (amount > 50000) {
        flags.push(`Large transaction detected: ₹${amount.toLocaleString('en-IN')}`);
    }

    // Rule 2: Rapid fire transfers (more than 5 in last 60 seconds)
    const [recentTx] = await pool.query(
        `SELECT COUNT(*) as cnt FROM transactions
     WHERE sender = ? AND created_at >= NOW() - INTERVAL 1 MINUTE`,
        [uid]
    );
    if (recentTx[0].cnt >= 5) {
        flags.push(`Rapid transfers: ${recentTx[0].cnt} transactions in the last minute`);
    }

    if (flags.length > 0) {
        // Log to fraud_logs
        for (const reason of flags) {
            await pool.query(
                `INSERT INTO fraud_logs (uid, amount, reason) VALUES (?, ?, ?)`,
                [uid, amount, reason]
            );
        }
        return { isFraud: true, reasons: flags };
    }

    return { isFraud: false, reasons: [] };
}

module.exports = { detectFraud };
