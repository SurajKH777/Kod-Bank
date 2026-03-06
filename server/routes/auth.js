const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { loginLimiter } = require('../middleware/rateLimiter');
require('dotenv').config();

// ─── POST /api/register ───────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
    const { username, email, phone, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ success: false, message: 'Username, email, and password are required.' });
    }

    if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    try {
        // Check uniqueness
        const [existing] = await pool.query(
            `SELECT uid FROM kodusers WHERE username = ? OR email = ? LIMIT 1`,
            [username, email]
        );
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: 'Username or email already registered.' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        await pool.query(
            `INSERT INTO kodusers (username, email, phone, password, balance, role) VALUES (?, ?, ?, ?, 100000, 'Customer')`,
            [username, email, phone || null, hashedPassword]
        );

        return res.status(201).json({ success: true, message: '🎉 Account created successfully! Welcome to KodBank.' });
    } catch (err) {
        console.error('Register error:', err);
        return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
});

// ─── POST /api/login ──────────────────────────────────────────────────────────
router.post('/login', loginLimiter, async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    try {
        const [users] = await pool.query(
            `SELECT uid, username, password, role FROM kodusers WHERE username = ? LIMIT 1`,
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }

        const user = users[0];
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }

        // Generate JWT
        const expiryDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        const token = jwt.sign(
            { sub: user.username, uid: user.uid, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Store token in CJWT table
        await pool.query(
            `INSERT INTO CJWT (token, uid, expiry) VALUES (?, ?, ?)`,
            [token, user.uid, expiryDate]
        );

        // Set HttpOnly cookie
        res.cookie('auth_token', token, {
            httpOnly: true,
            secure: false, // set true in production with HTTPS
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000,
        });

        return res.json({
            success: true,
            message: '✅ Login successful!',
            user: { username: user.username, role: user.role },
        });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
});

// ─── GET /api/me ──────────────────────────────────────────────────────────────
const jwtAuth = require('../middleware/jwtAuth');
router.get('/me', jwtAuth, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT uid, username, email, phone, role, created_at FROM kodusers WHERE uid = ? LIMIT 1`,
            [req.user.uid]
        );
        if (rows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });
        return res.json({ success: true, user: rows[0] });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Server error.' });
    }
});

module.exports = router;
