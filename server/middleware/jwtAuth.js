const jwt = require('jsonwebtoken');
const pool = require('../db');
require('dotenv').config();

async function jwtAuth(req, res, next) {
    const token = req.cookies?.auth_token;

    if (!token) {
        return res.status(401).json({ success: false, message: 'Authentication required. Please login.' });
    }

    try {
        // 1. Verify JWT signature and expiry
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 2. Check token exists in CJWT table (not revoked)
        const [rows] = await pool.query(
            `SELECT tid, expiry FROM CJWT WHERE token = ? AND uid = ? LIMIT 1`,
            [token, decoded.uid]
        );

        if (rows.length === 0) {
            res.clearCookie('auth_token');
            return res.status(401).json({ success: false, message: 'Session expired or revoked. Please login again.' });
        }

        // 3. Check DB expiry
        const expiryDate = new Date(rows[0].expiry);
        if (expiryDate < new Date()) {
            // Clean up expired token
            await pool.query(`DELETE FROM CJWT WHERE tid = ?`, [rows[0].tid]);
            res.clearCookie('auth_token');
            return res.status(401).json({ success: false, message: 'Session expired. Please login again.' });
        }

        // 4. Attach user to request
        req.user = decoded;
        next();
    } catch (err) {
        res.clearCookie('auth_token');
        return res.status(401).json({ success: false, message: 'Invalid session. Please login again.' });
    }
}

module.exports = jwtAuth;
