const pool = require('./db');

async function runMigrations() {
    const conn = await pool.getConnection();
    try {
        console.log('🔄 Running database migrations...');

        // Table: kodusers
        await conn.query(`
      CREATE TABLE IF NOT EXISTS kodusers (
        uid INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        balance BIGINT DEFAULT 100000,
        phone VARCHAR(20),
        role VARCHAR(20) DEFAULT 'Customer',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log('  ✅ Table kodusers ready');

        // Table: CJWT (Cookie JWT store)
        await conn.query(`
      CREATE TABLE IF NOT EXISTS CJWT (
        tid INT AUTO_INCREMENT PRIMARY KEY,
        token TEXT NOT NULL,
        uid INT,
        expiry DATETIME NOT NULL,
        FOREIGN KEY (uid) REFERENCES kodusers(uid) ON DELETE CASCADE
      )
    `);
        console.log('  ✅ Table CJWT ready');

        // Table: transactions
        await conn.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sender INT,
        receiver INT,
        amount BIGINT,
        type VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sender) REFERENCES kodusers(uid) ON DELETE SET NULL,
        FOREIGN KEY (receiver) REFERENCES kodusers(uid) ON DELETE SET NULL
      )
    `);
        console.log('  ✅ Table transactions ready');

        // Table: fraud_logs
        await conn.query(`
      CREATE TABLE IF NOT EXISTS fraud_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        uid INT,
        amount BIGINT,
        reason TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (uid) REFERENCES kodusers(uid) ON DELETE CASCADE
      )
    `);
        console.log('  ✅ Table fraud_logs ready');

        // Create default admin account if not exists
        const bcrypt = require('bcryptjs');
        const [admins] = await conn.query(`SELECT uid FROM kodusers WHERE username = ? LIMIT 1`, ['admin']);
        if (admins.length === 0) {
            const hashedPw = await bcrypt.hash('Admin@123', 10);
            await conn.query(
                `INSERT INTO kodusers (username, email, password, balance, phone, role) VALUES (?, ?, ?, ?, ?, ?)`,
                ['admin', 'admin@kodbank.com', hashedPw, 9999999, '9999999999', 'Admin']
            );
            console.log('  ✅ Default admin account created (admin / Admin@123)');
        }

        console.log('🎉 All migrations completed successfully!');
    } catch (err) {
        console.error('❌ Migration error:', err.message);
        throw err;
    } finally {
        conn.release();
    }
}

module.exports = { runMigrations };
