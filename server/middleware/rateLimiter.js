const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,                   // max 10 attempts per window
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: '⚠️ Too many login attempts. Please try again after 15 minutes.',
    },
    skipSuccessfulRequests: false,
});

const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 60,
    message: {
        success: false,
        message: 'Too many requests. Please slow down.',
    },
});

module.exports = { loginLimiter, apiLimiter };
