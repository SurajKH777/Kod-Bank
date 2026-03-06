# KodBank AI Banking System

<div align="center">
  <h2>🏦 KodBank — AI Banking System</h2>
  <p>Production-grade fintech demo with voice assistant, QR payments, fraud detection, and admin dashboard</p>
</div>

---

## 🚀 Quick Start

### 1. Setup MySQL Database

Open MySQL Workbench or any MySQL client and run:

```sql
CREATE DATABASE kodbank;
```

### 2. Configure Environment

Edit `.env` in the root directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword       ← Change this!
DB_NAME=kodbank
JWT_SECRET=kodbank_super_strong_random_secret_minimum_32chars_2024!
PORT=5000
```

### 3. Start the Backend

```bash
# From root directory (KodBank/)
npm start
```

> On first start, the server auto-creates all 4 tables and a default admin account.

### 4. Start the Frontend

```bash
# From frontend/ directory
cd frontend
npx vite
```

Frontend → http://localhost:5173  
Backend  → http://localhost:5000

---

## 🔐 Default Credentials

| Role  | Username | Password   |
|-------|----------|------------|
| Admin | `admin`  | `Admin@123`|

New users get **₹1,00,000** welcome bonus on registration.

---

## 📁 Project Structure

```
KodBank/
├── .env                        # Environment variables
├── package.json                # Backend deps
│
├── server/
│   ├── index.js                # Express server entry
│   ├── db.js                   # MySQL connection pool
│   ├── migrations.js           # Auto table creation
│   │
│   ├── routes/
│   │   ├── auth.js             # Register, Login, /me
│   │   ├── balance.js          # GET /api/balance
│   │   ├── transfer.js         # POST /api/transfer
│   │   ├── transactions.js     # GET /api/transactions
│   │   ├── logout.js           # POST /api/logout
│   │   ├── qrpayment.js        # GET /api/qrcode
│   │   └── admin.js            # Admin routes
│   │
│   ├── middleware/
│   │   ├── jwtAuth.js          # JWT cookie auth guard
│   │   ├── rateLimiter.js      # Rate limiting (10/15min for login)
│   │   └── adminAuth.js        # Admin role guard
│   │
│   └── utils/
│       ├── fraudDetection.js   # Rule-based AI fraud engine
│       └── qrGenerator.js      # QR code generator
│
└── frontend/
    ├── index.html              # App shell
    ├── style.css               # Full dark glassmorphism CSS
    ├── package.json            # Vite + canvas-confetti
    └── src/
        ├── main.js             # Boot + loading screen
        ├── router.js           # Hash-based router + auth guards
        ├── auth.js             # API fetch wrapper + helpers
        └── pages/
            ├── home.js         # Landing page
            ├── login.js        # Login form
            ├── register.js     # Registration form
            ├── dashboard.js    # Dashboard + quick actions
            ├── transfer.js     # Money transfer
            ├── transactions.js # Transaction history
            ├── qr.js           # QR payment code
            ├── voiceAssistant.js # AI voice banking
            └── admin.js        # Admin dashboard + fraud logs
```

---

## 🎯 Features

| Feature | Details |
|---------|---------|
| 🔐 Auth | JWT stored in HttpOnly cookies (never localStorage) |
| 🔑 Passwords | bcrypt hashed with salt rounds = 10 |
| 🛡️ Rate Limiting | 10 login attempts / 15 min |
| 💸 Transfers | Atomic SQL transactions (no partial updates) |
| 🤖 Fraud Detection | Rule-based: >₹50K or >5 transfers/min |
| 🎙️ Voice Banking | Web Speech API: balance, transfer, navigation |
| 📱 QR Payments | Dynamic QR per user, downloadable PNG |
| 📊 Admin Panel | User list, fraud logs, platform stats |
| 🎉 Confetti | Canvas confetti on balance reveal |

---

## 🔌 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/register` | No | Register new user |
| POST | `/api/login` | No | Login + set cookie |
| GET | `/api/me` | Yes | Get current user |
| POST | `/api/logout` | Yes | Revoke session |
| GET | `/api/balance` | Yes | Get balance |
| POST | `/api/transfer` | Yes | Send money |
| GET | `/api/transactions` | Yes | Last 20 transactions |
| GET | `/api/qrcode` | Yes | Get QR code |
| GET | `/api/admin/users` | Admin | All users |
| GET | `/api/admin/fraudlogs` | Admin | Fraud alerts |
| GET | `/api/admin/stats` | Admin | Platform stats |

---

## 🗄️ Database Tables

- **kodusers** — user accounts with balances
- **CJWT** — JWT token store (session management)
- **transactions** — all money transfers
- **fraud_logs** — flagged suspicious activity

---

## 🎙️ Voice Commands

Say these commands after pressing the mic button:

- `"Check my balance"` → Shows current balance
- `"Send 500 rupees to Rahul"` → Initiates transfer
- `"Show my transactions"` → Opens history
- `"Go to transfer"` → Navigates to transfer page
- `"Logout"` → Signs out
