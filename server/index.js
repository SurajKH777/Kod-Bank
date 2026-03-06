require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { runMigrations } = require('./migrations');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// ─── Routes ───────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/auth');
const balanceRoutes = require('./routes/balance');
const transferRoutes = require('./routes/transfer');
const transactionRoutes = require('./routes/transactions');
const logoutRoutes = require('./routes/logout');
const qrRoutes = require('./routes/qrpayment');
const adminRoutes = require('./routes/admin');

app.use('/api', authRoutes);
app.use('/api/balance', balanceRoutes);
app.use('/api/transfer', transferRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/logout', logoutRoutes);
app.use('/api/qrcode', qrRoutes);
app.use('/api/admin', adminRoutes);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        service: 'KodBank AI Banking API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
    });
});

// ─── 404 catch-all ────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'API route not found.' });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ─── Start server after migrations ───────────────────────────────────────────
async function startServer() {
    try {
        await runMigrations();
        app.listen(PORT, () => {
            console.log('');
            console.log('╔══════════════════════════════════════════╗');
            console.log('║   🏦 KodBank AI Banking System Server    ║');
            console.log(`║   🚀 Running on http://localhost:${PORT}    ║`);
            console.log('║   📡 Frontend: http://localhost:5173     ║');
            console.log('╚══════════════════════════════════════════╝');
            console.log('');
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}

startServer();
